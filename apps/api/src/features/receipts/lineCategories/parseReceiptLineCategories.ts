import type { AssignableCategory } from '../../categorization/llm/nearbyCategories';
import { foldLabel, resolveAssignableCategory } from '../../categorization/llm/nearbyCategories';

/**
 * One entry per line holding only the category's bare name: the answer's length is what a long
 * receipt waits on, so the group (and the emoji, see the prompt) are left for the catalog to fill in.
 */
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
                },
                required: ['lineIndex', 'categoryName'],
                additionalProperties: false,
            },
        },
    },
    required: ['lines'],
    additionalProperties: false,
} as const;

/**
 * One pick per receipt line, in order. A line stays null when the model left it out, named a
 * category that is not assignable or that two groups share, or picked it more than once. Null overall when the completion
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

    const ambiguous = ambiguousNames(catalog);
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
        const category = resolveAssignableCategory(catalog, categoryName, null);
        picks[index] = category && !ambiguous.has(foldLabel(category.name)) ? category : null;
    }
    // Two answers for one line is no answer.
    for (const index of repeated) {
        picks[index] = null;
    }
    return picks;
}

/**
 * The answer carries no group, so a name two groups share (say "Software" and "💽 Software") could
 * be either: such a line is left for the reviewer rather than guessed.
 */
function ambiguousNames(catalog: readonly AssignableCategory[]): Set<string> {
    const seen = new Set<string>();
    const ambiguous = new Set<string>();
    for (const category of catalog) {
        const folded = foldLabel(category.name);
        if (seen.has(folded)) {
            ambiguous.add(folded);
        }
        seen.add(folded);
    }
    return ambiguous;
}
