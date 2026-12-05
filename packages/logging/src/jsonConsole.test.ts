import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { LogLevel } from './jsonConsole';
import { formatLogLine, handleUncaughtException, installJsonConsole } from './jsonConsole';

const ALLOWED_KEYS = ['time', 'level', 'message', 'logger', 'context', 'error'];

type ParsedRecord = {
    time: string;
    level: LogLevel;
    message: string;
    context?: Record<string, unknown>;
    error?: { type: string; message: string; stack: string };
};

/** Asserts the line obeys the docs/logging.md contract and returns it parsed. */
function parse(line: string): ParsedRecord {
    expect(line).not.toMatch(/[\r\n]/);
    const record = JSON.parse(line) as ParsedRecord;
    for (const key of Object.keys(record)) {
        expect(ALLOWED_KEYS).toContain(key);
    }
    expect(record.time).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    expect(typeof record.message).toBe('string');
    expect(record.message.length).toBeGreaterThan(0);
    if (record.error) {
        expect(typeof record.error.type).toBe('string');
        expect(typeof record.error.message).toBe('string');
        expect(typeof record.error.stack).toBe('string');
    }
    return record;
}

const format = (...args: unknown[]) => parse(formatLogLine('info', args));

describe('formatLogLine', () => {
    it('puts a message and a plain object into message and context', () => {
        const record = format('receipt extract failed', { id: 'r_123', attempts: 2 });
        expect(record).toMatchObject({
            level: 'info',
            message: 'receipt extract failed',
            context: { id: 'r_123', attempts: 2 },
        });
        expect(record.error).toBeUndefined();
    });

    it('shallow-merges several plain objects into context', () => {
        expect(format('x', { a: 1 }, { b: 2 }).context).toEqual({ a: 1, b: 2 });
    });

    it('puts a message and an Error into message and error', () => {
        const record = format('Receipt binding sweep failed', new TypeError('x is undefined'));
        expect(record.message).toBe('Receipt binding sweep failed');
        expect(record.error).toMatchObject({ type: 'TypeError', message: 'x is undefined' });
        expect(record.error?.stack).toContain('TypeError: x is undefined\n    at ');
    });

    it('uses the error message when an Error is the only argument', () => {
        class HttpError extends Error {}
        const record = format(new HttpError('not found'));
        expect(record.message).toBe('not found');
        expect(record.error?.type).toBe('HttpError');
    });

    it('appends the error cause to the stack', () => {
        const record = format(new Error('outer', { cause: new RangeError('inner') }));
        expect(record.error?.stack).toContain('\nCaused by: RangeError: inner');
    });

    it('joins primitive arguments the way util.format does', () => {
        expect(format('Applied %s %d', 'up', 3).message).toBe('Applied up 3');
        expect(format('receipt header vision failed', 'timeout').message).toBe('receipt header vision failed timeout');
        expect(format('count', 2, true, null).message).toBe('count 2 true null');
    });

    it('strips ANSI colour codes from the message', () => {
        expect(format('\u001b[34mblue\u001b[39m').message).toBe('blue');
    });

    it('falls back to a placeholder when there is no text', () => {
        expect(format().message).toBe('(no message)');
        expect(format({ a: 1 }).message).toBe('(no message)');
    });

    it('puts arrays, class instances and a second Error under context.args', () => {
        const record = format('x', [1, 2], new Map([['k', 1]]), new Error('first'), new Error('second'));
        expect(record.error?.message).toBe('first');
        expect(record.context?.args).toEqual([
            [1, 2],
            [['k', 1]],
            expect.objectContaining({ type: 'Error', message: 'second' }),
        ]);
    });

    it('marks circular references without flagging shared ones', () => {
        const shared = { n: 1 };
        const circular: Record<string, unknown> = { shared, again: shared };
        circular.self = circular;
        expect(format('c', circular).context).toEqual({ shared: { n: 1 }, again: { n: 1 }, self: '[Circular]' });
    });

    it('serializes BigInt, functions, symbols, dates and nested Errors', () => {
        const record = format('v', {
            big: 10n,
            fn: function named() {},
            sym: Symbol('s'),
            when: new Date('2026-01-02T03:04:05.000Z'),
            cause: new Error('nested'),
        });
        expect(record.context).toMatchObject({
            big: '10',
            fn: '[Function named]',
            sym: 'Symbol(s)',
            when: '2026-01-02T03:04:05.000Z',
            cause: { type: 'Error', message: 'nested' },
        });
    });

    it('survives a getter that throws', () => {
        const record = format('g', {
            get bad() {
                throw new Error('nope');
            },
        });
        expect(record.context?.args).toEqual(['[Unserializable]']);
    });

    it('still writes one valid line when the record cannot be built', () => {
        const hostile = new Proxy(
            {},
            {
                getPrototypeOf() {
                    throw new Error('hostile');
                },
            },
        );
        const record = parse(formatLogLine('warn', ['x', hostile]));
        expect(record.level).toBe('warn');
        expect(record.message).toContain('Log record could not be serialized');
    });

    it('caps message, error message and stack', () => {
        const error = new Error('m'.repeat(5000));
        error.stack = 's'.repeat(20000);
        const record = format('x'.repeat(10000), error);
        expect(record.message).toHaveLength(4000);
        expect(record.message.endsWith('...[truncated]')).toBe(true);
        expect(record.error?.message).toHaveLength(2000);
        expect(record.error?.stack).toHaveLength(8000);
    });

    it('replaces an oversized context', () => {
        const line = formatLogLine('info', ['big', { blob: 'y'.repeat(20000) }]);
        expect(Buffer.byteLength(line)).toBeLessThanOrEqual(15000);
        expect(parse(line).context).toEqual({ truncated: true });
    });
});

describe('installJsonConsole', () => {
    const methods = ['log', 'info', 'debug', 'trace', 'warn', 'error'] as const;
    const originals = Object.fromEntries(methods.map((method) => [method, console[method]]));
    const originalFormat = process.env.LOG_FORMAT;
    let stdout: string[];
    let stderr: string[];

    beforeEach(() => {
        stdout = [];
        stderr = [];
        vi.spyOn(process.stdout, 'write').mockImplementation((chunk: string | Uint8Array) => {
            stdout.push(String(chunk));
            return true;
        });
        vi.spyOn(process.stderr, 'write').mockImplementation((chunk: string | Uint8Array) => {
            stderr.push(String(chunk));
            return true;
        });
    });

    afterEach(() => {
        Object.assign(console, originals);
        if (originalFormat === undefined) {
            delete process.env.LOG_FORMAT;
        } else {
            process.env.LOG_FORMAT = originalFormat;
        }
        process.off('uncaughtException', handleUncaughtException);
        vi.restoreAllMocks();
    });

    it('does nothing unless LOG_FORMAT is json', () => {
        delete process.env.LOG_FORMAT;
        const listeners = process.listenerCount('uncaughtException');
        installJsonConsole();
        expect(console.log).toBe(originals.log);
        expect(console.error).toBe(originals.error);
        expect(process.listenerCount('uncaughtException')).toBe(listeners);
    });

    it('maps each console method to its level and stream', () => {
        process.env.LOG_FORMAT = 'json';
        installJsonConsole();
        for (const method of methods) {
            console[method](`via ${method}`);
        }
        const levels = (lines: string[]) =>
            lines.map((line) => {
                expect(line.endsWith('\n')).toBe(true);
                const record = parse(line.slice(0, -1));
                return [record.message, record.level];
            });
        expect(levels(stdout)).toEqual([
            ['via log', 'info'],
            ['via info', 'info'],
            ['via debug', 'debug'],
            ['via trace', 'trace'],
        ]);
        expect(levels(stderr)).toEqual([
            ['via warn', 'warn'],
            ['via error', 'error'],
        ]);
    });

    it('is idempotent', () => {
        process.env.LOG_FORMAT = 'json';
        const listeners = process.listenerCount('uncaughtException');
        installJsonConsole();
        const installed = console.log;
        installJsonConsole();
        expect(console.log).toBe(installed);
        expect(process.listenerCount('uncaughtException')).toBe(listeners + 1);
    });

    it('logs an uncaught exception at fatal and exits 1', () => {
        const exit = vi.spyOn(process, 'exit').mockImplementation(() => undefined as never);
        handleUncaughtException(new Error('crash'), 'uncaughtException');
        const record = parse(stderr[0].trimEnd());
        expect(record).toMatchObject({ level: 'fatal', message: 'Uncaught exception: crash' });
        expect(record.error?.message).toBe('crash');
        expect(exit).toHaveBeenCalledWith(1);
    });

    it('logs a non-Error rejection reason in context', () => {
        vi.spyOn(process, 'exit').mockImplementation(() => undefined as never);
        handleUncaughtException('boom', 'unhandledRejection');
        expect(parse(stderr[0].trimEnd())).toMatchObject({
            level: 'fatal',
            message: 'Unhandled rejection',
            context: { reason: 'boom' },
        });
    });
});
