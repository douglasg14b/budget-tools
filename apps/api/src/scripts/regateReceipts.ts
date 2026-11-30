/**
 * Re-gates stored `ungated` receipts whose only fault was a "you saved" summary read as a
 * discount: lines + tax + tip already equal the printed total, so the discount counts as zero
 * (see `effectiveDiscountMilliunits`). Recomputes from the stored extract; no vision call.
 *
 * Dry run by default. `--apply` writes the rows.
 *
 *   pnpm --filter @budget-tools/api regate:receipts
 *   pnpm --filter @budget-tools/api regate:receipts --apply
 */

import process from 'node:process';

import { listReceipts, setReceiptExtract } from '../features/receipts/data/receiptsRepo';
import { formatReceiptExtractDump, parseReceiptExtract } from '../features/receipts/parseReceiptExtract';
import { arithmeticGate, effectiveDiscountMilliunits } from '../features/receipts/pipeline/arithmeticGate';

const dollars = (milliunits: number): string => (milliunits / 1000).toFixed(2);

async function main(): Promise<void> {
    const apply = process.argv.includes('--apply');
    let changed = 0;

    for (const receipt of await listReceipts()) {
        const payload = parseReceiptExtract(receipt.extractJson ?? null);
        if (receipt.extractStatus !== 'ungated' || receipt.totalsDisagree || !payload) {
            continue;
        }
        if (receipt.printedMilliunits == null || payload.discountMilliunits === 0) {
            continue;
        }
        const amounts = {
            lines: payload.lines,
            taxMilliunits: payload.taxMilliunits,
            discountMilliunits: payload.discountMilliunits,
            tipMilliunits: payload.tipMilliunits,
            printedMilliunits: receipt.printedMilliunits,
        };
        const discountMilliunits = effectiveDiscountMilliunits(amounts);
        if (discountMilliunits === payload.discountMilliunits) {
            continue;
        }
        if (!arithmeticGate({ ...amounts, discountMilliunits }).gated) {
            continue;
        }

        changed += 1;
        console.log(
            `${apply ? 'regate' : 'would regate'} ${receipt.id} ${receipt.vendor ?? '?'} ${receipt.purchaseDate ?? '?'}` +
                ` total ${dollars(receipt.printedMilliunits)}, discount ${dollars(payload.discountMilliunits)} -> 0`,
        );
        if (!apply) {
            continue;
        }
        await setReceiptExtract(receipt.id, {
            extractStatus: 'gated',
            extractJson: JSON.stringify({
                ...JSON.parse(receipt.extractJson ?? '{}'),
                gated: true,
                discountMilliunits,
            }),
            rawText: formatReceiptExtractDump(
                payload.lines,
                payload.taxMilliunits,
                discountMilliunits,
                payload.tipMilliunits,
            ),
            vendor: receipt.vendor,
            purchaseDate: receipt.purchaseDate,
            printedMilliunits: receipt.printedMilliunits,
            totalsDisagree: receipt.totalsDisagree,
            extractCostUsd: receipt.extractCostUsd,
            extractPromptTokens: receipt.extractPromptTokens,
            extractCompletionTokens: receipt.extractCompletionTokens,
        });
    }

    console.log(`${changed} receipt(s) ${apply ? 'regated' : 'would be regated (dry run; pass --apply to write)'}`);
}

main().then(
    () => process.exit(0),
    (error: unknown) => {
        console.error(error);
        process.exit(1);
    },
);
