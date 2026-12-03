import { alignAmountToBank } from '../amazonClassify/alignAmountToBank';
import type { ReceiptExtractStatus } from './data/receiptsSchema';
import { equalShareBankMilliunits } from './equalShareBankMilliunits';
import { parseReceiptExtract } from './parseReceiptExtract';
import type { ReceiptExtractLine } from './pipeline/arithmeticGate';
import type { ReceiptSplitDraftCategoryDto, ReceiptSplitDraftDto } from './receiptsDtos';

export type SeedReceiptSplitDraftInput = {
    readonly extractStatus: ReceiptExtractStatus | null;
    readonly totalsDisagree: boolean;
    readonly bankMilliunits: number;
    readonly extractJson: string | null;
    /** Where a reimbursable share goes; null when the catalog has no such category. */
    readonly reimbursableCategory: ReceiptSplitDraftCategoryDto | null;
};

/** The row for what the read lines leave unexplained against the bank charge. */
export const RECEIPT_DIFFERENCE_MEMO = 'Receipt difference';

type ParsedExtract = {
    readonly taxMilliunits: number;
    readonly discountMilliunits: number;
    readonly tipMilliunits: number;
    readonly lines: ReceiptExtractLine[];
};

/**
 * A written reimbursable amount wins: its share goes to the reimbursable category and the rest
 * stays for the reviewer. Otherwise the read line amounts seed the split whenever every line has
 * one, gated or not: whatever they leave unexplained against the bank charge (a fee the read
 * missed, a misread line) rides along as a "Receipt difference" row that the categorizer spreads
 * like tax. Only when a line has no amount do the names get equal shares of the bank. One name is
 * not a fake split.
 */
export function seedReceiptSplitDraft(input: SeedReceiptSplitDraftInput): ReceiptSplitDraftDto | null {
    const parsed = parseReceiptExtract(input.extractJson);
    const reimbursable = reimbursableSplitDraft(
        parsed?.reimbursable?.amountMilliunits ?? null,
        input.bankMilliunits,
        input.reimbursableCategory,
    );
    if (reimbursable) {
        return reimbursable;
    }
    if (input.extractStatus !== 'gated' && input.extractStatus !== 'ungated') {
        return null;
    }
    if (input.totalsDisagree) {
        return null;
    }
    if (!parsed) {
        return null;
    }
    const namedLines = namedReceiptLines(parsed.lines);
    if (namedLines.length === 0) {
        return null;
    }

    const lineRows = receiptLineRows(namedLines, parsed, input.bankMilliunits);
    const source = lineRows ? 'lines' : 'equal-shares';
    const amounts =
        lineRows ??
        equalShareBankMilliunits(input.bankMilliunits, namedLines.length).map((amount, index) => ({
            amountMilliunits: amount,
            memo: namedLines[index]?.name ?? null,
        }));

    return { kind: amounts.length <= 1 ? 'single' : 'split', source, lines: amounts };
}

/**
 * The item lines a draft is seeded from. A `lines` draft lists these first, in this order,
 * followed by its Tax, Discount, Tip, and Receipt difference rows.
 */
export function namedReceiptLines(lines: readonly ReceiptExtractLine[]): ReceiptExtractLine[] {
    return lines.filter((line) => line.name.trim());
}

/**
 * The written share needs no extract gate — it is checked against the bank charge itself. A share
 * larger than the charge cannot be right, so it seeds nothing and the mark alone stays visible.
 */
function reimbursableSplitDraft(
    amountMilliunits: number | null,
    bankMilliunits: number,
    category: ReceiptSplitDraftCategoryDto | null,
): ReceiptSplitDraftDto | null {
    if (amountMilliunits == null || !category || bankMilliunits === 0) {
        return null;
    }
    const share = alignAmountToBank(amountMilliunits, bankMilliunits);
    if (Math.abs(share) > Math.abs(bankMilliunits)) {
        return null;
    }
    const shareLine = { amountMilliunits: share, memo: null, category };
    if (share === bankMilliunits) {
        return { kind: 'single', source: 'reimbursable', lines: [shareLine] };
    }
    return {
        kind: 'split',
        source: 'reimbursable',
        lines: [shareLine, { amountMilliunits: bankMilliunits - share, memo: null }],
    };
}

function receiptLineRows(
    namedLines: readonly ReceiptExtractLine[],
    parsed: ParsedExtract,
    bankMilliunits: number,
): ReceiptSplitDraftDto['lines'] | null {
    if (namedLines.some((line) => line.amountMilliunits == null)) {
        return null;
    }
    const items = namedLines.map((line) => ({
        amountMilliunits: alignAmountToBank(line.amountMilliunits ?? 0, bankMilliunits),
        memo: line.name,
    }));
    const rows = [...items];
    if (parsed.taxMilliunits !== 0) {
        rows.push({
            amountMilliunits: alignAmountToBank(parsed.taxMilliunits, bankMilliunits),
            memo: 'Tax',
        });
    }
    if (parsed.discountMilliunits !== 0) {
        rows.push({
            amountMilliunits: -alignAmountToBank(parsed.discountMilliunits, bankMilliunits),
            memo: 'Discount',
        });
    }
    if (parsed.tipMilliunits !== 0) {
        rows.push({
            amountMilliunits: alignAmountToBank(parsed.tipMilliunits, bankMilliunits),
            memo: 'Tip',
        });
    }
    const sum = rows.reduce((total, row) => total + row.amountMilliunits, 0);
    if (sum !== bankMilliunits) {
        rows.push({ amountMilliunits: bankMilliunits - sum, memo: RECEIPT_DIFFERENCE_MEMO });
    }
    return rows;
}
