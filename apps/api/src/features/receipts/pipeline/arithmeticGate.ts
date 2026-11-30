export type ReceiptExtractLine = {
    readonly name: string;
    readonly amountMilliunits: number | null;
    readonly quantity: number | null;
};

export type ArithmeticGateInput = {
    readonly lines: readonly ReceiptExtractLine[];
    readonly taxMilliunits: number;
    readonly discountMilliunits: number;
    readonly tipMilliunits: number;
    readonly printedMilliunits: number;
};

export type ArithmeticGateResult = {
    readonly gated: boolean;
    readonly computedTotalMilliunits: number | null;
};

/**
 * Lines + tax − discounts + tip must equal the grand total exactly. Any null line amount fails the gate.
 */
export function arithmeticGate(input: ArithmeticGateInput): ArithmeticGateResult {
    const amounts: number[] = [];
    for (const line of input.lines) {
        if (line.amountMilliunits == null) {
            return { gated: false, computedTotalMilliunits: null };
        }
        amounts.push(line.amountMilliunits);
    }
    const computedTotalMilliunits =
        amounts.reduce((sum, amount) => sum + amount, 0) +
        input.taxMilliunits -
        input.discountMilliunits +
        input.tipMilliunits;
    return {
        gated: computedTotalMilliunits === input.printedMilliunits,
        computedTotalMilliunits,
    };
}

/**
 * The discount to store. It is subtracted only when that makes the totals close. When the lines
 * already reach the printed total without it, it is a "you saved" summary beneath prices that are
 * already net, so it counts as zero. Subtracting it again would fail the gate on a receipt whose
 * lines are right.
 */
export function effectiveDiscountMilliunits(input: ArithmeticGateInput): number {
    if (input.discountMilliunits === 0 || arithmeticGate(input).gated) {
        return input.discountMilliunits;
    }
    return arithmeticGate({ ...input, discountMilliunits: 0 }).gated ? 0 : input.discountMilliunits;
}

export function printedTotalsDisagree(
    headerPrintedMilliunits: number | null,
    linesPrintedMilliunits: number | null,
): boolean {
    return (
        headerPrintedMilliunits != null &&
        linesPrintedMilliunits != null &&
        headerPrintedMilliunits !== linesPrintedMilliunits
    );
}
