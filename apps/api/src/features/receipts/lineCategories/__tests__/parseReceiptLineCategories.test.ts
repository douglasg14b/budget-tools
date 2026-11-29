import { describe, expect, it } from 'vitest';

import { parseReceiptLineCategories } from '../parseReceiptLineCategories';

const CATALOG = [
    { id: 'cat-dining', name: '🍔 Dining Out', groupName: 'Wants' },
    { id: 'cat-groceries', name: 'Groceries', groupName: 'Needs' },
];

function completion(lines: unknown[]): string {
    return JSON.stringify({ lines });
}

describe('parseReceiptLineCategories', () => {
    it('resolves each pick against the assignable catalog, emoji folded', () => {
        const picks = parseReceiptLineCategories(
            completion([
                { lineIndex: 1, categoryName: 'Groceries', categoryGroupName: 'Needs' },
                { lineIndex: 0, categoryName: 'Dining Out', categoryGroupName: 'Wants' },
            ]),
            CATALOG,
            2,
        );
        expect(picks?.map((pick) => pick?.id ?? null)).toEqual(['cat-dining', 'cat-groceries']);
    });

    it('leaves a line blank for an unknown category or when the model skips it', () => {
        const picks = parseReceiptLineCategories(
            completion([{ lineIndex: 0, categoryName: 'Hardware', categoryGroupName: 'Home' }]),
            CATALOG,
            2,
        );
        expect(picks).toEqual([null, null]);
    });

    it('ignores out-of-range and non-integer indexes', () => {
        const picks = parseReceiptLineCategories(
            completion([
                { lineIndex: 2, categoryName: 'Groceries', categoryGroupName: 'Needs' },
                { lineIndex: -1, categoryName: 'Groceries', categoryGroupName: 'Needs' },
                { lineIndex: 0.5, categoryName: 'Groceries', categoryGroupName: 'Needs' },
                { lineIndex: 1, categoryName: 'Groceries', categoryGroupName: 'Needs' },
            ]),
            CATALOG,
            2,
        );
        expect(picks?.map((pick) => pick?.id ?? null)).toEqual([null, 'cat-groceries']);
    });

    it('drops a line picked more than once', () => {
        const picks = parseReceiptLineCategories(
            completion([
                { lineIndex: 0, categoryName: 'Groceries', categoryGroupName: 'Needs' },
                { lineIndex: 0, categoryName: 'Dining Out', categoryGroupName: 'Wants' },
                { lineIndex: 1, categoryName: 'Groceries', categoryGroupName: 'Needs' },
            ]),
            CATALOG,
            2,
        );
        expect(picks?.map((pick) => pick?.id ?? null)).toEqual([null, 'cat-groceries']);
    });

    it('returns no picks for unreadable completions', () => {
        expect(parseReceiptLineCategories('not json', CATALOG, 2)).toBeNull();
        expect(parseReceiptLineCategories('[]', CATALOG, 2)).toBeNull();
        expect(parseReceiptLineCategories('{"rationale":"none"}', CATALOG, 2)).toBeNull();
    });
});
