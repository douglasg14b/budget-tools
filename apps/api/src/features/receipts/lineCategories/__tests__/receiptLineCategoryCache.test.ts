import { describe, expect, it } from 'vitest';

import { applyReceiptExtractEdit } from '../../applyReceiptExtractEdit';
import { parseReceiptExtract } from '../../parseReceiptExtract';
import { cachedReceiptLineCategories, receiptLineFingerprint } from '../categorizeReceiptLines';

const CATALOG = [
    { id: 'cat-dining', name: 'Dining Out', groupName: 'Wants' },
    { id: 'cat-groceries', name: 'Groceries', groupName: 'Needs' },
];

const COFFEE = { name: 'Coffee', amountMilliunits: 4500, quantity: 1 };
const MUFFIN = { name: 'Muffin', amountMilliunits: 3200, quantity: 1 };
const LINES = [COFFEE, MUFFIN];

describe('receiptLineFingerprint', () => {
    it('changes with the vendor, model, and each line name, amount, and quantity', () => {
        const base = receiptLineFingerprint('Corner Cafe', LINES, 'model-a');
        const variants = [
            receiptLineFingerprint('Other Cafe', LINES, 'model-a'),
            receiptLineFingerprint('Corner Cafe', LINES, 'model-b'),
            receiptLineFingerprint('Corner Cafe', [{ ...COFFEE, name: 'Tea' }, MUFFIN], 'model-a'),
            receiptLineFingerprint('Corner Cafe', [{ ...COFFEE, amountMilliunits: 4600 }, MUFFIN], 'model-a'),
            receiptLineFingerprint('Corner Cafe', [{ ...COFFEE, quantity: 2 }, MUFFIN], 'model-a'),
            receiptLineFingerprint('Corner Cafe', [COFFEE], 'model-a'),
        ];
        expect(receiptLineFingerprint('Corner Cafe', LINES, 'model-a')).toBe(base);
        for (const variant of variants) {
            expect(variant).not.toBe(base);
        }
    });
});

describe('cachedReceiptLineCategories', () => {
    const fingerprint = receiptLineFingerprint('Corner Cafe', LINES, 'model-a');

    it('reuses picks, blanks included, while the fingerprint matches', () => {
        const picks = cachedReceiptLineCategories(
            { fingerprint, model: 'model-a', categoryIds: ['cat-dining', null] },
            fingerprint,
            CATALOG,
        );
        expect(picks?.map((pick) => pick?.id ?? null)).toEqual(['cat-dining', null]);
    });

    it('ignores picks for other lines', () => {
        expect(
            cachedReceiptLineCategories(
                { fingerprint: 'stale', model: 'model-a', categoryIds: ['cat-dining', null] },
                fingerprint,
                CATALOG,
            ),
        ).toBeNull();
        expect(cachedReceiptLineCategories(undefined, fingerprint, CATALOG)).toBeNull();
    });

    it('ignores picks once a category is no longer assignable', () => {
        expect(
            cachedReceiptLineCategories(
                { fingerprint, model: 'model-a', categoryIds: ['cat-dining', 'cat-hidden'] },
                fingerprint,
                CATALOG,
            ),
        ).toBeNull();
    });
});

describe('line categories in the stored extract', () => {
    const cache = { fingerprint: 'abc', model: 'model-a', categoryIds: ['cat-dining', null] };
    const extractJson = JSON.stringify({ gated: true, taxMilliunits: 0, lines: LINES, lineCategories: cache });

    it('survives parsing and drops a malformed cache', () => {
        expect(parseReceiptExtract(extractJson)?.lineCategories).toEqual(cache);
        const malformed = JSON.stringify({ lines: LINES, lineCategories: { fingerprint: 'abc', categoryIds: [1] } });
        expect(parseReceiptExtract(malformed)?.lineCategories).toBeUndefined();
    });

    it('is dropped by a reviewer edit', () => {
        const edited = applyReceiptExtractEdit({
            previousExtractJson: extractJson,
            edit: {
                vendor: 'Corner Cafe',
                purchaseDate: '2026-02-09',
                printedMilliunits: 7700,
                taxMilliunits: 0,
                discountMilliunits: 0,
                lines: LINES,
            },
        });
        expect(edited.kind).toBe('applied');
        if (edited.kind === 'applied') {
            expect(parseReceiptExtract(edited.extractJson)?.lineCategories).toBeUndefined();
        }
    });
});
