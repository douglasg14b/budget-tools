import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AppDatabaseClient } from '../../../data-persistence/database';
import { createTestAppDatabase } from '../../../data-persistence/testDatabase';
import { listCategories } from '../../categories/listCategories';
import type { TransactionDetailDto } from '../../categorization/categorizationDtos';
import { completeOpenRouterJson } from '../../categorization/llm/openRouterClient';
import { setOperatingMode } from '../../operatingMode/data/operatingModeRepo';
import { insertReceiptOriginal, requireReceipt, setReceiptExtract } from '../data/receiptsRepo';
import type { ReceiptExtractStatus } from '../data/receiptsSchema';
import { listTransactionsForReceiptMatch } from '../listTransactionsForReceiptMatch';
import { lookupByReceipt, matchPreview } from '../lookupReceiptMatch';
import { parseReceiptExtract } from '../parseReceiptExtract';

vi.mock('../../categories/listCategories', () => ({ listCategories: vi.fn() }));
vi.mock('../listTransactionsForReceiptMatch', () => ({ listTransactionsForReceiptMatch: vi.fn() }));
vi.mock('../../categorization/llm/openRouterClient', async (importOriginal) => ({
    ...(await importOriginal<typeof import('../../categorization/llm/openRouterClient')>()),
    completeOpenRouterJson: vi.fn(),
}));

const complete = vi.mocked(completeOpenRouterJson);

const DINING = { id: 'cat-dining', name: 'Dining Out', groupName: 'Wants' };
const GROCERIES = { id: 'cat-groceries', name: 'Groceries', groupName: 'Needs' };

/** Coffee 4.50 + Muffin 3.20 + tax 0.62 - discount 0.20 = 8.12. */
const EXTRACT = JSON.stringify({
    gated: true,
    taxMilliunits: 620,
    discountMilliunits: 200,
    lines: [
        { name: 'Coffee', amountMilliunits: 4500, quantity: 1 },
        { name: 'Muffin', amountMilliunits: 3200, quantity: 1 },
    ],
});

function picks(...lines: { lineIndex: number; categoryName: string }[]) {
    return { content: JSON.stringify({ lines }), usage: null };
}

function previewReceipt(extractStatus: ReceiptExtractStatus, extractJson: string = EXTRACT) {
    return {
        id: 'rcp-1',
        vendor: 'Corner Cafe',
        purchaseDate: '2026-02-09',
        printedMilliunits: 8120,
        totalsDisagree: false,
        extractStatus,
        extractJson,
    };
}

function preview(extractStatus: ReceiptExtractStatus, extractJson: string = EXTRACT) {
    return matchPreview({
        receipts: [previewReceipt(extractStatus, extractJson)],
        transaction: {
            id: 'txn-1',
            date: '2026-02-10',
            amount: -8120,
            payeeName: 'Corner Cafe',
            importPayeeName: 'CORNER CAFE',
            importPayeeNameOriginal: null,
        },
    });
}

beforeEach(() => {
    vi.stubEnv('OPENROUTER_API_KEY', 'test-key');
    complete.mockReset();
    vi.mocked(listCategories).mockResolvedValue({
        groups: [
            {
                id: 'g-wants',
                name: 'Wants',
                hidden: false,
                categories: [{ id: DINING.id, name: DINING.name, hidden: false, note: null }],
            },
            {
                id: 'g-needs',
                name: 'Needs',
                hidden: false,
                categories: [{ id: GROCERIES.id, name: GROCERIES.name, hidden: false, note: null }],
            },
        ],
    });
});

afterEach(() => {
    vi.unstubAllEnvs();
});

describe('receipt lookup line categories', () => {
    it('categorizes a gated draft whose lines sum to the bank and folds the adjustments in', async () => {
        complete.mockResolvedValue(
            picks({ lineIndex: 0, categoryName: 'Dining Out' }, { lineIndex: 1, categoryName: 'Groceries' }),
        );
        const result = await preview('gated');
        expect(result.splitDraft).toEqual({
            kind: 'split',
            source: 'lines',
            lines: [
                { amountMilliunits: -4750, memo: 'Coffee', category: DINING },
                { amountMilliunits: -3370, memo: 'Muffin', category: GROCERIES },
            ],
        });
        expect(complete).toHaveBeenCalledTimes(1);
        const request = complete.mock.calls[0]?.[0];
        expect(request?.purpose).toBe('receipt-line-categories');
        expect(request?.user).toContain('[0] Coffee | 1 | 4.50');
        // Receipt-only: no bank descriptor, transaction id, or bank amount.
        expect(request?.user).not.toContain('CORNER CAFE');
        expect(request?.user).not.toContain('txn-1');
        expect(request?.user).not.toContain('8.12');
        expect(request?.user).not.toContain('8120');
    });

    it('categorizes an ungated draft and spreads the unexplained gap like tax', async () => {
        complete.mockResolvedValue(
            picks({ lineIndex: 0, categoryName: 'Dining Out' }, { lineIndex: 1, categoryName: 'Dining Out' }),
        );
        // Lines without the tax and discount sum to 7.70, not the 8.12 charge.
        const short = JSON.stringify({ ...JSON.parse(EXTRACT), taxMilliunits: 0, discountMilliunits: 0 });
        const result = await preview('ungated', short);
        expect(result.splitDraft).toEqual({
            kind: 'single',
            source: 'lines',
            lines: [{ amountMilliunits: -8120, memo: 'Coffee; Muffin', category: DINING }],
        });
    });

    it('does not ask the model for an equal-share draft', async () => {
        const unread = JSON.stringify({
            ...JSON.parse(EXTRACT),
            lines: [
                { name: 'Coffee', amountMilliunits: 4500, quantity: 1 },
                { name: 'Muffin', amountMilliunits: null, quantity: 1 },
            ],
        });
        const result = await preview('ungated', unread);
        expect(result.splitDraft?.source).toBe('equal-shares');
        expect(result.splitDraft?.lines.some((line) => line.category)).toBe(false);
        expect(complete).not.toHaveBeenCalled();
    });

    it('returns the seeded draft when the model call fails', async () => {
        complete.mockRejectedValue(new Error('OpenRouter request timed out'));
        const result = await preview('gated');
        expect(result.splitDraft).toEqual({
            kind: 'split',
            source: 'lines',
            lines: [
                { amountMilliunits: -4500, memo: 'Coffee' },
                { amountMilliunits: -3200, memo: 'Muffin' },
                { amountMilliunits: -620, memo: 'Tax' },
                { amountMilliunits: 200, memo: 'Discount' },
            ],
        });
    });

    it('returns the seeded draft without an API key and makes no call', async () => {
        vi.stubEnv('OPENROUTER_API_KEY', '');
        const result = await preview('gated');
        expect(result.splitDraft?.lines.some((line) => line.category)).toBe(false);
        expect(complete).not.toHaveBeenCalled();
    });

    it('folds the adjustments in and leaves a line it could not place uncategorized', async () => {
        complete.mockResolvedValue(picks({ lineIndex: 0, categoryName: 'Dining Out' }));
        const result = await preview('gated');
        expect(result.splitDraft).toEqual({
            kind: 'split',
            source: 'lines',
            lines: [
                { amountMilliunits: -4750, memo: 'Coffee', category: DINING },
                { amountMilliunits: -3370, memo: 'Muffin' },
            ],
        });
    });
});

describe('Live lookup line-category cache', () => {
    let directory: string;
    let appDb: Awaited<ReturnType<typeof createTestAppDatabase>>;
    let database: AppDatabaseClient;

    beforeEach(async () => {
        directory = await mkdtemp(join(tmpdir(), 'api-receipts-line-categories-'));
        appDb = await createTestAppDatabase();
        database = appDb.db;
        await setOperatingMode('live', database);
        vi.mocked(listTransactionsForReceiptMatch).mockResolvedValue([bankTransaction()]);
    });

    afterEach(async () => {
        await appDb.close();
        await rm(directory, { recursive: true, force: true });
    });

    async function storedReceipt(): Promise<string> {
        const created = await insertReceiptOriginal(
            { bytes: Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]), receiptsDir: join(directory, 'files') },
            database,
        );
        await setReceiptExtract(
            created.id,
            {
                extractStatus: 'gated',
                extractJson: EXTRACT,
                rawText: null,
                vendor: 'Corner Cafe',
                purchaseDate: '2026-02-09',
                printedMilliunits: 8120,
                totalsDisagree: false,
            },
            database,
        );
        return created.id;
    }

    it('caches the picks on the extract and reuses them without a second call', async () => {
        complete.mockResolvedValue(
            picks({ lineIndex: 0, categoryName: 'Dining Out' }, { lineIndex: 1, categoryName: 'Dining Out' }),
        );
        const id = await storedReceipt();

        const first = await lookupByReceipt(id, database);
        const stored = await requireReceipt(id, database);
        const second = await lookupByReceipt(id, database);

        expect(first.splitDraft).toEqual({
            kind: 'single',
            source: 'lines',
            lines: [{ amountMilliunits: -8120, memo: 'Coffee; Muffin', category: DINING }],
        });
        expect(second.splitDraft).toEqual(first.splitDraft);
        expect(complete).toHaveBeenCalledTimes(1);
        expect(parseReceiptExtract(stored.extractJson)?.lineCategories?.categoryIds).toEqual([
            'cat-dining',
            'cat-dining',
        ]);
        // The rest of the extract is kept as written.
        expect(JSON.parse(stored.extractJson ?? '{}')).toMatchObject(JSON.parse(EXTRACT));
    });

    it('asks once for concurrent lookups of the same lines', async () => {
        // Slow enough that the second lookup arrives while the first is still waiting on the model.
        complete.mockImplementation(
            () =>
                new Promise((resolve) => {
                    setTimeout(() => resolve(picks({ lineIndex: 0, categoryName: 'Dining Out' })), 200);
                }),
        );
        const id = await storedReceipt();
        await Promise.all([lookupByReceipt(id, database), lookupByReceipt(id, database)]);
        expect(complete).toHaveBeenCalledTimes(1);
    });

    it('asks again once a picked category is no longer assignable', async () => {
        complete.mockResolvedValue(picks({ lineIndex: 0, categoryName: 'Groceries' }));
        const id = await storedReceipt();
        await lookupByReceipt(id, database);
        vi.mocked(listCategories).mockResolvedValue({
            groups: [
                {
                    id: 'g-wants',
                    name: 'Wants',
                    hidden: false,
                    categories: [{ id: DINING.id, name: DINING.name, hidden: false, note: null }],
                },
            ],
        });
        await lookupByReceipt(id, database);
        expect(complete).toHaveBeenCalledTimes(2);
    });
});

function bankTransaction(): TransactionDetailDto {
    return {
        id: 'txn-1',
        date: '2026-02-10',
        amount: -8120,
        memo: null,
        cleared: 'cleared',
        approved: true,
        flagColor: null,
        flagName: null,
        accountId: 'acct',
        accountName: 'Checking',
        payeeId: 'payee',
        payeeName: 'Corner Cafe',
        categoryId: null,
        categoryName: null,
        importId: null,
        importPayeeName: 'CORNER CAFE',
        importPayeeNameOriginal: null,
    };
}
