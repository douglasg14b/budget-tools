import { describe, expect, it } from 'vitest';

import { allocateReceiptAdjustments } from '../allocateReceiptAdjustments';
import type { ReceiptSplitDraftDto, ReceiptSplitDraftLineDto } from '../receiptsDtos';

const DINING = { id: 'cat-dining', name: 'Dining Out', groupName: 'Wants' };
const GROCERIES = { id: 'cat-groceries', name: 'Groceries', groupName: 'Needs' };

function draft(lines: ReceiptSplitDraftLineDto[]): ReceiptSplitDraftDto {
    return { kind: 'split', source: 'lines', lines };
}

describe('allocateReceiptAdjustments', () => {
    it('spreads tax and discount by amount in whole cents, leftover to the largest category', () => {
        const result = allocateReceiptAdjustments(
            draft([
                { amountMilliunits: -4500, memo: 'Coffee', category: DINING },
                { amountMilliunits: -3200, memo: 'Muffin', category: GROCERIES },
                { amountMilliunits: -620, memo: 'Tax' },
                { amountMilliunits: 200, memo: 'Discount' },
            ]),
            2,
            -8120,
        );
        // Net -4.20: Dining 24.5c floors to 24c, Groceries 17.4c to 17c, the leftover cent goes to Dining.
        expect(result).toEqual({
            kind: 'split',
            source: 'lines',
            lines: [
                { amountMilliunits: -4750, memo: 'Coffee', category: DINING },
                { amountMilliunits: -3370, memo: 'Muffin', category: GROCERIES },
            ],
        });
    });

    it('merges lines that share a category, in first-seen order, joining memos', () => {
        const result = allocateReceiptAdjustments(
            draft([
                { amountMilliunits: -1000, memo: 'Milk', category: GROCERIES },
                { amountMilliunits: -2000, memo: 'Sandwich', category: DINING },
                { amountMilliunits: -500, memo: 'Bread', category: GROCERIES },
            ]),
            3,
            -3500,
        );
        expect(result.lines).toEqual([
            { amountMilliunits: -1500, memo: 'Milk; Bread', category: GROCERIES },
            { amountMilliunits: -2000, memo: 'Sandwich', category: DINING },
        ]);
    });

    it('gives the leftover to the later category on a tie', () => {
        const result = allocateReceiptAdjustments(
            draft([
                { amountMilliunits: -1000, memo: 'A', category: DINING },
                { amountMilliunits: -1000, memo: 'B', category: GROCERIES },
                { amountMilliunits: -10, memo: 'Tax' },
            ]),
            2,
            -2010,
        );
        expect(result.lines.map((line) => line.amountMilliunits)).toEqual([-1000, -1010]);
    });

    it('folds a single category into one line for the whole charge', () => {
        const result = allocateReceiptAdjustments(
            draft([
                { amountMilliunits: -12_660, memo: 'Dinner', category: DINING },
                { amountMilliunits: -5000, memo: 'Tip' },
            ]),
            1,
            -17_660,
        );
        expect(result).toEqual({
            kind: 'single',
            source: 'lines',
            lines: [{ amountMilliunits: -17_660, memo: 'Dinner', category: DINING }],
        });
    });

    it('keeps the bank sign for a refund', () => {
        const result = allocateReceiptAdjustments(
            draft([
                { amountMilliunits: 4500, memo: 'Coffee', category: DINING },
                { amountMilliunits: 3200, memo: 'Muffin', category: GROCERIES },
                { amountMilliunits: 620, memo: 'Tax' },
                { amountMilliunits: -200, memo: 'Discount' },
            ]),
            2,
            8120,
        );
        expect(result.lines.map((line) => line.amountMilliunits)).toEqual([4750, 3370]);
    });

    it('caps a merged memo at the YNAB memo limit', () => {
        const items = Array.from({ length: 60 }, (_, index) => ({
            amountMilliunits: -1000,
            memo: `Item number ${index}`,
            category: GROCERIES,
        }));
        const [line] = allocateReceiptAdjustments(draft(items), 60, -60_000).lines;
        expect(line?.memo?.length).toBe(500);
        expect(line?.memo?.endsWith('…')).toBe(true);
    });

    it('merges the placed lines and leaves each unplaced line on its own, adjustments spread over all', () => {
        const result = allocateReceiptAdjustments(
            draft([
                { amountMilliunits: -4500, memo: 'Coffee', category: DINING },
                { amountMilliunits: -1000, memo: 'Mystery' },
                { amountMilliunits: -3000, memo: 'Bagel', category: DINING },
                { amountMilliunits: -500, memo: 'Gadget' },
                { amountMilliunits: -900, memo: 'Tax' },
            ]),
            4,
            -9900,
        );
        // Net -0.90 over 9.00 of items: Dining (7.50) takes 75c, each 10c-per-dollar share for the rest.
        expect(result).toEqual({
            kind: 'split',
            source: 'lines',
            lines: [
                { amountMilliunits: -8250, memo: 'Coffee; Bagel', category: DINING },
                { amountMilliunits: -1100, memo: 'Mystery' },
                { amountMilliunits: -550, memo: 'Gadget' },
            ],
        });
    });

    it('keeps the draft when no line has a category', () => {
        const unplaced = draft([
            { amountMilliunits: -4500, memo: 'Coffee' },
            { amountMilliunits: -3200, memo: 'Muffin' },
        ]);
        expect(allocateReceiptAdjustments(unplaced, 2, -7700)).toBe(unplaced);
    });

    it('keeps the draft for a zero or opposite-sign item line', () => {
        const zero = draft([
            { amountMilliunits: -4500, memo: 'Coffee', category: DINING },
            { amountMilliunits: 0, memo: 'Free refill', category: DINING },
        ]);
        expect(allocateReceiptAdjustments(zero, 2, -4500)).toBe(zero);
        const returned = draft([
            { amountMilliunits: -4500, memo: 'Coffee', category: DINING },
            { amountMilliunits: 1000, memo: 'Return', category: GROCERIES },
        ]);
        expect(allocateReceiptAdjustments(returned, 2, -3500)).toBe(returned);
    });

    it('keeps the draft when the lines do not add up to the bank charge', () => {
        const off = draft([
            { amountMilliunits: -4500, memo: 'Coffee', category: DINING },
            { amountMilliunits: -620, memo: 'Tax' },
        ]);
        expect(allocateReceiptAdjustments(off, 1, -5000)).toBe(off);
    });

    it('keeps the draft when the spread would leave a category at zero', () => {
        // Each category takes 99c of the $19.90 discount; the leftover cent zeroes the later one.
        const zeroed = draft([
            { amountMilliunits: -1000, memo: 'Coffee', category: DINING },
            { amountMilliunits: -1000, memo: 'Milk', category: GROCERIES },
            { amountMilliunits: 1990, memo: 'Discount' },
        ]);
        expect(allocateReceiptAdjustments(zeroed, 2, -10)).toBe(zeroed);
    });
});
