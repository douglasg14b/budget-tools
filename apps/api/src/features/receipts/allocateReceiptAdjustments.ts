import { YNAB_MEMO_MAX_LENGTH } from '../ynabSync/classificationDecision';
import type { ReceiptSplitDraftCategoryDto, ReceiptSplitDraftDto, ReceiptSplitDraftLineDto } from './receiptsDtos';

/** Receipts are in whole cents; YNAB amounts are milliunits. */
const CENT_MILLIUNITS = 10;

type CategoryGroup = {
    readonly category: ReceiptSplitDraftCategoryDto | undefined;
    amountMilliunits: number;
    readonly memos: string[];
};

/**
 * Once at least one item line has a category: one line per category (first-seen order), with the
 * Tax, Discount, and Tip rows spread across them by amount in whole cents. An item the model could
 * not place stays its own uncategorized line (with its share of the adjustments) for the reviewer
 * to pick. The cents that rounding leaves over go to the largest line. Anything that does not add
 * up exactly keeps the draft as it is, separate adjustment rows and all.
 *
 * `itemCount` is how many leading draft lines are items; the rest are the adjustment rows.
 */
export function allocateReceiptAdjustments(
    draft: ReceiptSplitDraftDto,
    itemCount: number,
    bankMilliunits: number,
): ReceiptSplitDraftDto {
    const items = draft.lines.slice(0, itemCount);
    const adjustments = draft.lines.slice(itemCount);
    if (items.length === 0 || bankMilliunits === 0) {
        return draft;
    }
    if (
        !items.some((line) => line.category) ||
        !items.every((line) => isBankSigned(line.amountMilliunits, bankMilliunits))
    ) {
        return draft;
    }

    const groups = groupByCategory(items);
    const itemsTotal = totalOf(items);
    const net = totalOf(adjustments);
    const shares = groups.map(
        (group) => Math.trunc((net * group.amountMilliunits) / (itemsTotal * CENT_MILLIUNITS)) * CENT_MILLIUNITS,
    );
    const leftover = net - shares.reduce((sum, share) => sum + share, 0);
    const largest = largestIndex(groups);

    const lines: ReceiptSplitDraftLineDto[] = groups.map((group, index) => ({
        amountMilliunits: group.amountMilliunits + (shares[index] ?? 0) + (index === largest ? leftover : 0),
        memo: joinedMemo(group.memos),
        ...(group.category ? { category: group.category } : {}),
    }));
    if (
        totalOf(lines) !== bankMilliunits ||
        !lines.every((line) => isBankSigned(line.amountMilliunits, bankMilliunits))
    ) {
        return draft;
    }
    return { kind: lines.length <= 1 ? 'single' : 'split', source: draft.source, lines };
}

/** Uncategorized items are never merged: each may belong somewhere different. */
function groupByCategory(items: readonly ReceiptSplitDraftLineDto[]): CategoryGroup[] {
    const groups = new Map<string, CategoryGroup>();
    for (const [index, line] of items.entries()) {
        const key = line.category ? `category:${line.category.id}` : `line:${index}`;
        const group = groups.get(key) ?? { category: line.category, amountMilliunits: 0, memos: [] };
        group.amountMilliunits += line.amountMilliunits;
        const memo = line.memo?.trim();
        if (memo) {
            group.memos.push(memo);
        }
        groups.set(key, group);
    }
    return [...groups.values()];
}

/** Ties go to the later category. */
function largestIndex(groups: readonly CategoryGroup[]): number {
    let largest = 0;
    for (const [index, group] of groups.entries()) {
        if (Math.abs(group.amountMilliunits) >= Math.abs(groups[largest]?.amountMilliunits ?? 0)) {
            largest = index;
        }
    }
    return largest;
}

function isBankSigned(amountMilliunits: number, bankMilliunits: number): boolean {
    return amountMilliunits !== 0 && Math.sign(amountMilliunits) === Math.sign(bankMilliunits);
}

function totalOf(lines: readonly ReceiptSplitDraftLineDto[]): number {
    return lines.reduce((sum, line) => sum + line.amountMilliunits, 0);
}

/** Same joiner and cap the Classify page uses when a collapsed split's memos move onto one line. */
function joinedMemo(memos: readonly string[]): string | null {
    const joined = memos.join('; ');
    if (!joined) {
        return null;
    }
    return joined.length <= YNAB_MEMO_MAX_LENGTH ? joined : `${joined.slice(0, YNAB_MEMO_MAX_LENGTH - 1).trimEnd()}…`;
}
