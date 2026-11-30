import { describe, expect, it } from 'vitest';

import { arithmeticGate, effectiveDiscountMilliunits, printedTotalsDisagree } from '../arithmeticGate';

describe('arithmeticGate', () => {
    it('gates when lines plus tax minus discounts equal printed milliunits', () => {
        expect(
            arithmeticGate({
                lines: [
                    { name: 'Coffee', amountMilliunits: 4500, quantity: 1 },
                    { name: 'Muffin', amountMilliunits: 3200, quantity: 1 },
                ],
                taxMilliunits: 620,
                discountMilliunits: 200,
                tipMilliunits: 0,
                printedMilliunits: 8120,
            }),
        ).toEqual({ gated: true, computedTotalMilliunits: 8120 });
    });

    it('adds the tip toward the grand total', () => {
        expect(
            arithmeticGate({
                lines: [{ name: 'Subtotal', amountMilliunits: 12_660, quantity: null }],
                taxMilliunits: 0,
                discountMilliunits: 0,
                tipMilliunits: 5000,
                printedMilliunits: 17_660,
            }),
        ).toEqual({ gated: true, computedTotalMilliunits: 17_660 });
    });

    it('does not gate when the sum disagrees with printed', () => {
        expect(
            arithmeticGate({
                lines: [{ name: 'Coffee', amountMilliunits: 4500, quantity: 1 }],
                taxMilliunits: 0,
                discountMilliunits: 0,
                tipMilliunits: 0,
                printedMilliunits: 5000,
            }),
        ).toEqual({ gated: false, computedTotalMilliunits: 4500 });
    });

    it('does not gate when any line amount is missing', () => {
        expect(
            arithmeticGate({
                lines: [
                    { name: 'Coffee', amountMilliunits: 4500, quantity: 1 },
                    { name: 'Unknown', amountMilliunits: null, quantity: null },
                ],
                taxMilliunits: 0,
                discountMilliunits: 0,
                tipMilliunits: 0,
                printedMilliunits: 4500,
            }),
        ).toEqual({ gated: false, computedTotalMilliunits: null });
    });

    it('treats an empty line list as gated only when tax minus discount equals printed', () => {
        expect(
            arithmeticGate({
                lines: [],
                taxMilliunits: 1000,
                discountMilliunits: 0,
                tipMilliunits: 0,
                printedMilliunits: 1000,
            }),
        ).toEqual({ gated: true, computedTotalMilliunits: 1000 });
        expect(
            arithmeticGate({
                lines: [],
                taxMilliunits: 0,
                discountMilliunits: 0,
                tipMilliunits: 0,
                printedMilliunits: 1000,
            }).gated,
        ).toBe(false);
    });
});

describe('effectiveDiscountMilliunits', () => {
    const lines = [
        { name: 'Milk', amountMilliunits: 5990, quantity: 1 },
        { name: 'Berries', amountMilliunits: 4990, quantity: 1 },
    ];

    it('keeps a discount that makes the totals close', () => {
        expect(
            effectiveDiscountMilliunits({
                lines,
                taxMilliunits: 0,
                discountMilliunits: 1000,
                tipMilliunits: 0,
                printedMilliunits: 9980,
            }),
        ).toBe(1000);
    });

    it('drops a "you saved" summary when the lines already reach the printed total', () => {
        expect(
            effectiveDiscountMilliunits({
                lines,
                taxMilliunits: 0,
                discountMilliunits: 7100,
                tipMilliunits: 0,
                printedMilliunits: 10_980,
            }),
        ).toBe(0);
    });

    it('keeps the discount when neither reading closes, so the receipt stays ungated', () => {
        expect(
            effectiveDiscountMilliunits({
                lines,
                taxMilliunits: 0,
                discountMilliunits: 7100,
                tipMilliunits: 0,
                printedMilliunits: 12_345,
            }),
        ).toBe(7100);
    });

    it('leaves a zero discount alone', () => {
        expect(
            effectiveDiscountMilliunits({
                lines,
                taxMilliunits: 0,
                discountMilliunits: 0,
                tipMilliunits: 0,
                printedMilliunits: 10_980,
            }),
        ).toBe(0);
    });
});

describe('printedTotalsDisagree', () => {
    it('is true only when both totals exist and differ', () => {
        expect(printedTotalsDisagree(1000, 1100)).toBe(true);
        expect(printedTotalsDisagree(1000, 1000)).toBe(false);
        expect(printedTotalsDisagree(1000, null)).toBe(false);
        expect(printedTotalsDisagree(null, 1000)).toBe(false);
        expect(printedTotalsDisagree(null, null)).toBe(false);
    });
});
