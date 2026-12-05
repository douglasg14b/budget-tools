import { format, stripVTControlCharacters } from 'node:util';

/**
 * Single-line JSON logging for Node services, per `docs/logging.md`.
 *
 * `installJsonConsole()` swaps the `console` methods for ones that write one JSON object per line,
 * so the existing `console.*` calls across the code base need no changes. It only does anything
 * when `LOG_FORMAT=json`; local runs keep their plain output.
 */

export type LogLevel = 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal';

type JsonError = { type: string; message: string; stack: string };

type LogRecord = {
    time: string;
    level: LogLevel;
    message: string;
    context?: Record<string, unknown>;
    error?: JsonError;
};

const MAX_MESSAGE = 4000;
const MAX_ERROR_MESSAGE = 2000;
const MAX_STACK = 8000;
const MAX_LINE_BYTES = 15000;
const MAX_DEPTH = 8;
const MAX_CAUSES = 3;
const TRUNCATED = '...[truncated]';

const METHOD_LEVELS = {
    trace: 'trace',
    debug: 'debug',
    log: 'info',
    info: 'info',
    warn: 'warn',
    error: 'error',
} as const satisfies Record<string, LogLevel>;

type ConsoleMethod = keyof typeof METHOD_LEVELS;

/** Marks the console methods this module installed, so a second install is a no-op. */
const INSTALLED = Symbol.for('budget-tools.jsonConsole');

export function installJsonConsole(): void {
    if (process.env.LOG_FORMAT !== 'json' || INSTALLED in console.log) {
        return;
    }
    for (const method of Object.keys(METHOD_LEVELS) as ConsoleMethod[]) {
        const level = METHOD_LEVELS[method];
        const replacement = (...args: unknown[]) => writeLine(level, formatLogLine(level, args));
        console[method] = Object.assign(replacement, { [INSTALLED]: true });
    }
    process.on('uncaughtException', handleUncaughtException);
}

/**
 * Logs a crash at `fatal` and exits 1, as Node itself would. Unhandled rejections arrive here too
 * (Node's default `--unhandled-rejections=throw`), with `origin` saying which it was.
 */
export function handleUncaughtException(error: unknown, origin?: string): void {
    const what = origin === 'unhandledRejection' ? 'Unhandled rejection' : 'Uncaught exception';
    const args = error instanceof Error ? [`${what}: ${safeString(error.message)}`, error] : [what, { reason: error }];
    writeLine('fatal', formatLogLine('fatal', args));
    process.exit(1);
}

function writeLine(level: LogLevel, line: string): void {
    const stream = level === 'warn' || level === 'error' || level === 'fatal' ? process.stderr : process.stdout;
    stream.write(`${line}\n`);
}

/** Turns one `console.*` call into one JSON line. Never throws. */
export function formatLogLine(level: LogLevel, args: readonly unknown[], now: Date = new Date()): string {
    const time = now.toISOString();
    try {
        return serialize(buildRecord(time, level, args));
    } catch (failure) {
        return JSON.stringify({
            time,
            level,
            message: cap(`Log record could not be serialized: ${safeString(failure)}`, MAX_MESSAGE),
        });
    }
}

function buildRecord(time: string, level: LogLevel, args: readonly unknown[]): LogRecord {
    const texts: unknown[] = [];
    const context: Record<string, unknown> = {};
    const others: unknown[] = [];
    let error: JsonError | undefined;

    for (const arg of args) {
        if (arg instanceof Error && !error) {
            error = toJsonError(arg);
        } else if (arg === null || (typeof arg !== 'object' && typeof arg !== 'function')) {
            texts.push(arg);
        } else if (isPlainObject(arg)) {
            const safe = toSafe(arg, [], 0);
            if (typeof safe === 'object' && safe !== null && !Array.isArray(safe)) {
                Object.assign(context, safe);
            } else {
                others.push(safe);
            }
        } else {
            others.push(toSafe(arg, [], 0));
        }
    }
    if (others.length > 0) {
        context.args = others;
    }

    const text = stripVTControlCharacters(format(...texts));
    const message = text || (error ? error.message || error.type : '(no message)');

    const record: LogRecord = { time, level, message: cap(message, MAX_MESSAGE) };
    if (Object.keys(context).length > 0) {
        record.context = context;
    }
    if (error) {
        record.error = error;
    }
    return record;
}

function serialize(record: LogRecord): string {
    const line = JSON.stringify(record);
    if (record.context && Buffer.byteLength(line) > MAX_LINE_BYTES) {
        return JSON.stringify({ ...record, context: { truncated: true } });
    }
    return line;
}

function toJsonError(error: Error): JsonError {
    const type = errorType(error);
    const message = safeString(error.message);
    let stack = typeof error.stack === 'string' ? error.stack : `${type}: ${message}`;

    let cause = error.cause;
    for (let depth = 0; depth < MAX_CAUSES && cause !== undefined; depth++) {
        if (cause instanceof Error) {
            stack += `\nCaused by: ${cause.stack ?? `${errorType(cause)}: ${cause.message}`}`;
            cause = cause.cause;
        } else {
            stack += `\nCaused by: ${safeString(cause)}`;
            cause = undefined;
        }
    }

    return { type, message: cap(message, MAX_ERROR_MESSAGE), stack: cap(stack, MAX_STACK) };
}

/** `TypeError`, `AbortError`; for a subclass that never set `name`, its class name. */
function errorType(error: Error): string {
    if (typeof error.name === 'string' && error.name && error.name !== 'Error') {
        return error.name;
    }
    return error.constructor?.name || 'Error';
}

function isPlainObject(value: object): boolean {
    const proto = Object.getPrototypeOf(value);
    return proto === Object.prototype || proto === null;
}

/** A JSON-safe copy of `value`: no circular refs, BigInts, functions or symbols. */
function toSafe(value: unknown, ancestors: readonly object[], depth: number): unknown {
    switch (typeof value) {
        case 'string':
        case 'boolean':
        case 'undefined':
            return value;
        case 'number':
            return Number.isFinite(value) ? value : String(value);
        case 'bigint':
        case 'symbol':
            return value.toString();
        case 'function':
            return `[Function ${value.name || 'anonymous'}]`;
        case 'object':
            return value === null ? null : objectToSafe(value, ancestors, depth);
    }
}

function objectToSafe(value: object, ancestors: readonly object[], depth: number): unknown {
    if (ancestors.includes(value)) {
        return '[Circular]';
    }
    if (depth >= MAX_DEPTH) {
        return '[Too deep]';
    }
    try {
        if (value instanceof Error) {
            return toJsonError(value);
        }
        if (value instanceof Date) {
            return Number.isNaN(value.getTime()) ? 'Invalid Date' : value.toISOString();
        }
        if (ArrayBuffer.isView(value)) {
            return `[${value.constructor.name} ${value.byteLength} bytes]`;
        }
        const nested = [...ancestors, value];
        const child = (item: unknown) => toSafe(item, nested, depth + 1);
        if (Array.isArray(value)) {
            return value.map(child);
        }
        if (value instanceof Map) {
            return Array.from(value, ([key, item]) => [child(key), child(item)]);
        }
        if (value instanceof Set) {
            return Array.from(value, child);
        }
        if ('toJSON' in value && typeof value.toJSON === 'function') {
            return child(value.toJSON());
        }
        const result: Record<string, unknown> = {};
        for (const [key, item] of Object.entries(value)) {
            result[key] = child(item);
        }
        return result;
    } catch {
        return '[Unserializable]';
    }
}

function safeString(value: unknown): string {
    try {
        return String(value);
    } catch {
        return '[Unprintable]';
    }
}

function cap(text: string, max: number): string {
    return text.length <= max ? text : `${text.slice(0, max - TRUNCATED.length)}${TRUNCATED}`;
}
