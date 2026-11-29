---
title: Receipt-prefilled categorized splits
status: in-progress
created: 2026-10-28
---

# Receipt-prefilled categorized splits

When a transaction is bound to a gated receipt whose lines sum exactly to the bank amount, the Classify card opens a split that is already categorized, and Space accepts it. No auto-approve. Nothing reaches YNAB without that keystroke.

## Why this is enough

- The amounts are already hard facts. The binding is exact-amount and confirmed by Jev. The arithmetic gate checks the lines. The split draft uses real line amounts only when they equal the bank amount (`receipts/seedReceiptSplitDraft.ts`).
- The only gap is the categories. Item lines come back with no category.
- Measurement can wait. The cached model picks plus the split YNAB keeps (`transactions.subtransactions`) are enough to compute the hit rate later with a single query.

## Scope

1. **Line categorizer.**
   - The model picks a category for each line. It never picks amounts.
   - The prompt is receipt-only: vendor, date, line names, quantities and amounts, plus the assignable category list. No payee, no bank amount, no account.
   - Unknown categories stay blank.
   - It runs during the receipt lookup, only on exact gated drafts. The picks are cached with the extract and checked against a line fingerprint, so editing the extract invalidates them.
2. **Fold the adjustments in.**
   - When every line has a category, tax, discount and tip are spread across the categories by amount, in whole cents. Leftover cents go to the largest category.
   - Lines that share a category are then merged into one.
   - If anything doesn't add up exactly, the draft keeps the separate Tax/Discount/Tip rows.
3. **Web.** Blank lines get the card's top suggestion only for the reimbursable share. A line the model couldn't place stays visibly blank.

## Out of scope (for now)

- Auto-approve.
- Bulk accept of receipt splits.
- A measurement endpoint.
- Background or sweeper categorization.
