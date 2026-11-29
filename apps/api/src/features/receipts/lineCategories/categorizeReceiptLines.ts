import { createHash } from 'node:crypto';

import type { AppDatabaseClient } from '../../../data-persistence/database';
import { getOpenRouterApiKey, OPENROUTER_BASE_URL, OPENROUTER_MODEL } from '../../../environment';
import type { AssignableCategory } from '../../categorization/llm/nearbyCategories';
import { completeOpenRouterJson } from '../../categorization/llm/openRouterClient';
import { allocateReceiptAdjustments } from '../allocateReceiptAdjustments';
import { setReceiptExtractJsonIfUnchanged } from '../data/receiptsRepo';
import type { ReceiptLineCategories } from '../parseReceiptExtract';
import { parseReceiptExtract } from '../parseReceiptExtract';
import type { ReceiptExtractLine } from '../pipeline/arithmeticGate';
import type { ReceiptSplitDraftDto } from '../receiptsDtos';
import { loadAssignableCatalog } from '../reimbursableCategory';
import { namedReceiptLines } from '../seedReceiptSplitDraft';
import { buildReceiptLinePrompt, RECEIPT_LINE_PROMPT_VERSION } from './buildReceiptLinePrompt';
import { parseReceiptLineCategories, RECEIPT_LINE_CATEGORIES_SCHEMA } from './parseReceiptLineCategories';

const OPENROUTER_TIMEOUT_MS = 20_000;

type LinePicks = (AssignableCategory | null)[];

/** Classify prefetches a card and its neighbours, so the same lines can be asked for at once. */
const inFlight = new Map<string, Promise<LinePicks | null>>();

export type CategorizableReceipt = {
    readonly id: string;
    readonly vendor: string | null;
    readonly purchaseDate: string | null;
    readonly extractJson?: string | null;
};

/**
 * A draft whose amounts are the gated receipt lines gets a model category per item line, then
 * the adjustments folded in. Any failure returns the draft as seeded: the lookup never fails here.
 * `persist` caches the picks on the stored row; Practice receipts are not stored, so they skip it.
 */
export async function categorizeReceiptDraft(input: {
    readonly receipt: CategorizableReceipt;
    readonly draft: ReceiptSplitDraftDto;
    readonly bankMilliunits: number;
    readonly persist: boolean;
    readonly db?: AppDatabaseClient;
}): Promise<ReceiptSplitDraftDto> {
    if (input.draft.source !== 'lines') {
        return input.draft;
    }
    const extractJson = input.receipt.extractJson ?? null;
    const lines = namedReceiptLines(parseReceiptExtract(extractJson)?.lines ?? []);
    if (lines.length === 0) {
        return input.draft;
    }
    const picks = await receiptLineCategories(input.receipt, extractJson, lines, input.persist, input.db).catch(
        (error: unknown) => {
            const message = error instanceof Error ? error.message : String(error);
            console.error('receipt line categories skipped', { id: input.receipt.id, message });
            return null;
        },
    );
    if (!picks) {
        return input.draft;
    }
    const categorized: ReceiptSplitDraftDto = {
        ...input.draft,
        lines: input.draft.lines.map((line, index) => {
            const pick = index < lines.length ? picks[index] : null;
            return pick ? { ...line, category: { id: pick.id, name: pick.name, groupName: pick.groupName } } : line;
        }),
    };
    return allocateReceiptAdjustments(categorized, lines.length, input.bankMilliunits);
}

async function receiptLineCategories(
    receipt: CategorizableReceipt,
    extractJson: string | null,
    lines: readonly ReceiptExtractLine[],
    persist: boolean,
    db?: AppDatabaseClient,
): Promise<LinePicks | null> {
    const catalog = await loadAssignableCatalog();
    if (catalog.length === 0) {
        return null;
    }
    const fingerprint = receiptLineFingerprint(receipt.vendor, lines, OPENROUTER_MODEL);
    const cached = cachedReceiptLineCategories(parseReceiptExtract(extractJson)?.lineCategories, fingerprint, catalog);
    if (cached) {
        return cached;
    }
    const apiKey = getOpenRouterApiKey();
    if (!apiKey) {
        return null;
    }

    let pending = inFlight.get(fingerprint);
    if (!pending) {
        pending = askModel(receipt, lines, catalog, apiKey).finally(() => inFlight.delete(fingerprint));
        inFlight.set(fingerprint, pending);
    }
    const picks = await pending;
    if (picks && persist && extractJson) {
        await cachePicks(
            receipt.id,
            extractJson,
            { fingerprint, model: OPENROUTER_MODEL, categoryIds: picks.map((pick) => pick?.id ?? null) },
            db,
        );
    }
    return picks;
}

async function askModel(
    receipt: CategorizableReceipt,
    lines: readonly ReceiptExtractLine[],
    catalog: readonly AssignableCategory[],
    apiKey: string,
): Promise<LinePicks | null> {
    const prompt = buildReceiptLinePrompt({
        vendor: receipt.vendor,
        purchaseDate: receipt.purchaseDate,
        lines,
        catalog,
    });
    const { content } = await completeOpenRouterJson({
        purpose: 'receipt-line-categories',
        apiKey,
        baseUrl: OPENROUTER_BASE_URL,
        model: OPENROUTER_MODEL,
        system: prompt.system,
        user: prompt.user,
        timeoutMs: OPENROUTER_TIMEOUT_MS,
        schemaName: 'receipt_line_categories',
        schema: RECEIPT_LINE_CATEGORIES_SCHEMA as unknown as Record<string, unknown>,
    });
    return parseReceiptLineCategories(content, catalog, lines.length);
}

/** Written beside the extract only if nothing rewrote it meanwhile; a lost cache just asks again. */
async function cachePicks(
    receiptId: string,
    extractJson: string,
    lineCategories: ReceiptLineCategories,
    db?: AppDatabaseClient,
): Promise<void> {
    try {
        const record = JSON.parse(extractJson) as Record<string, unknown>;
        await setReceiptExtractJsonIfUnchanged(
            receiptId,
            extractJson,
            JSON.stringify({ ...record, lineCategories }),
            db,
        );
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error('receipt line categories cache skipped', { id: receiptId, message });
    }
}

/** Everything the picks depend on besides the catalog, which is checked id by id on read. */
export function receiptLineFingerprint(
    vendor: string | null,
    lines: readonly ReceiptExtractLine[],
    model: string,
): string {
    const key = [
        RECEIPT_LINE_PROMPT_VERSION,
        model,
        vendor,
        lines.map((line) => [line.name, line.amountMilliunits, line.quantity]),
    ];
    return createHash('sha256').update(JSON.stringify(key)).digest('hex');
}

/** Cached picks still hold only for the same lines, and only while every picked category is assignable. */
export function cachedReceiptLineCategories(
    cache: ReceiptLineCategories | undefined,
    fingerprint: string,
    catalog: readonly AssignableCategory[],
): LinePicks | null {
    if (!cache || cache.fingerprint !== fingerprint) {
        return null;
    }
    const byId = new Map(catalog.map((category) => [category.id, category]));
    const picks: LinePicks = [];
    for (const categoryId of cache.categoryIds) {
        if (categoryId === null) {
            picks.push(null);
            continue;
        }
        const category = byId.get(categoryId);
        if (!category) {
            return null;
        }
        picks.push(category);
    }
    return picks;
}
