import type { AssignableCategory } from '../../categorization/llm/nearbyCategories';
import { resolveAssignableCategory } from '../../categorization/llm/nearbyCategories';

export const RECEIPT_LINE_CATEGORIES_SCHEMA = {
    type: 'object',
    properties: {
        lines: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    lineIndex: { type: 'integer' },
                    categoryName: { type: 'string' },
                    categoryGroupName: { type: 'string' },
                },
                required: ['lineIndex', 'categoryName', 'categoryGroupName'],
                additionalProperties: false,
            },
        },
    },
    required: ['lines'],
    additionalProperties: false,
} as const;

/**
 * One pick per receipt line, in order. A line stays null when the model left it out, named a
 * category that is not assignable, or picked it more than once. Null overall when the completion
 * is not a readable `{ lines }` object, so nothing is cached for it.
 */
export function parseReceiptLineCategories(
    content: string,
    catalog: readonly AssignableCategory[],
    lineCount: number,
): (AssignableCategory | null)[] | null {
    let parsed: unknown;
    try {
        parsed = JSON.parse(content) as unknown;
    } catch {
        return null;
    }
    if (!parsed || typeof parsed !== 'object' || !Array.isArray((parsed as { lines?: unknown }).lines)) {
        return null;
    }

    const picks: (AssignableCategory | null)[] = Array.from({ length: lineCount }, () => null);
    const seen = new Set<number>();
    const repeated = new Set<number>();
    for (const entry of (parsed as { lines: unknown[] }).lines) {
        if (!entry || typeof entry !== 'object') {
            continue;
        }
        const row = entry as Record<string, unknown>;
        const index = row.lineIndex;
        if (typeof index !== 'number' || !Number.isInteger(index) || index < 0 || index >= lineCount) {
            continue;
        }
        if (seen.has(index)) {
            repeated.add(index);
            continue;
        }
        seen.add(index);
        const categoryName = typeof row.categoryName === 'string' ? row.categoryName : '';
        const categoryGroupName = typeof row.categoryGroupName === 'string' ? row.categoryGroupName : null;
        picks[index] = resolveAssignableCategory(catalog, categoryName, categoryGroupName);
    }
    // Two answers for one line is no answer.
    for (const index of repeated) {
        picks[index] = null;
    }
    return picks;
}
