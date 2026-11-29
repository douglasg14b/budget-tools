import type { AssignableCategory } from '../../categorization/llm/nearbyCategories';
import type { ReceiptExtractLine } from '../pipeline/arithmeticGate';

/** Part of the cache fingerprint: bump it when the prompt changes so cached picks are asked again. */
export const RECEIPT_LINE_PROMPT_VERSION = 1;

/**
 * Receipt-only on purpose: no payee, bank amount, or account. The amounts are already settled,
 * so the model only places each line in a category.
 */
export function buildReceiptLinePrompt(input: {
    readonly vendor: string | null;
    readonly purchaseDate: string | null;
    readonly lines: readonly ReceiptExtractLine[];
    readonly catalog: readonly AssignableCategory[];
}): { system: string; user: string } {
    const system = [
        "You pick this household's YNAB category for each line of one store receipt.",
        'Copy categoryName and categoryGroupName from the pick list as separate fields.',
        'categoryName is the category name only — including any emoji. Do not prefix it with the group or join them with a slash.',
        'Never invent a category.',
        'lineIndex is the [index] shown before the receipt line. Return at most one entry per line.',
        'Leave out a line when no category in the pick list fits it.',
    ].join(' ');

    if (input.lines.length === 0) {
        throw new Error('Receipt line prompt requires at least one line');
    }

    const lines: string[] = [];
    lines.push('Receipt:');
    lines.push(`- Vendor: ${input.vendor?.trim() || '(unknown)'}`);
    lines.push(`- Purchase date: ${input.purchaseDate ?? '(unknown)'}`);
    lines.push('Lines (name | qty | amount):');
    for (const [index, line] of input.lines.entries()) {
        lines.push(
            `- [${index}] ${line.name.trim()} | ${line.quantity ?? 'n/a'} | ${formatAmount(line.amountMilliunits)}`,
        );
    }
    lines.push('Pick list:');
    for (const category of input.catalog) {
        lines.push(
            `- categoryGroupName=${JSON.stringify(category.groupName)} categoryName=${JSON.stringify(category.name)}`,
        );
    }

    return { system, user: lines.join('\n') };
}

function formatAmount(milliunits: number | null): string {
    return milliunits == null ? 'n/a' : (milliunits / 1000).toFixed(2);
}
