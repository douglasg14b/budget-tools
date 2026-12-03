import { Button } from '@mantine/core';
import { IconChevronRight } from '@tabler/icons-react';
import { useState } from 'react';

import { formatTransactionDate } from '../formatTransactionDate';
import { formatYnabAmount } from '../formatYnabAmount';
import { ReceiptDetailDialog } from '../receipts/ReceiptDetailDialog';
import { ReceiptImageLightbox } from '../receipts/ReceiptImageLightbox';
import classes from './ClassifyReceiptContext.module.css';
import type { ReceiptOverlayModel } from './useReceiptOverlay';

type ClassifyReceiptContextProps = {
    error: string | null;
    overlay: ReceiptOverlayModel | undefined;
};

export function ClassifyReceiptContext({ error, overlay }: ClassifyReceiptContextProps) {
    // Keyed by receipt id so a photo opened for one receipt never reopens for the next card's.
    const [photoFor, setPhotoFor] = useState<string | null>(null);
    // The detail dialog loads by id on its own; it lives outside the overlay branches so a refetch
    // mid-view doesn't close it (unmounting this panel still does).
    const [detailId, setDetailId] = useState<string | null>(null);

    return (
        <div className={classes.panel}>
            <p className={classes.label}>Receipt</p>
            {overlay?.imageSrc ? (
                <>
                    <button
                        type="button"
                        className={classes.thumbButton}
                        aria-haspopup="dialog"
                        aria-label="View full receipt"
                        onClick={() => {
                            setPhotoFor(overlay.id);
                        }}
                    >
                        <img alt="" className={classes.thumb} src={overlay.imageSrc} />
                    </button>
                    <ReceiptImageLightbox
                        opened={photoFor === overlay.id}
                        src={overlay.imageSrc}
                        onClose={() => {
                            setPhotoFor(null);
                        }}
                    />
                </>
            ) : null}
            {overlay ? (
                <p className={classes.meta}>
                    {overlay.vendor ? <span>{overlay.vendor}</span> : <span>Unknown vendor</span>}
                    {overlay.purchaseDate ? (
                        <>
                            <span className={classes.dot} aria-hidden="true">
                                ·
                            </span>
                            <span>{formatTransactionDate(overlay.purchaseDate)}</span>
                        </>
                    ) : null}
                    {overlay.printedMilliunits != null ? (
                        <>
                            <span className={classes.dot} aria-hidden="true">
                                ·
                            </span>
                            <span>{formatYnabAmount(overlay.printedMilliunits)}</span>
                        </>
                    ) : null}
                </p>
            ) : null}
            {overlay ? <p className={classes.status}>{extractStatusCopy(overlay)}</p> : null}
            {overlay?.reimbursable ? (
                <p className={classes.reimbursable}>
                    {overlay.reimbursable.amountMilliunits != null
                        ? `Reimbursable · ${formatYnabAmount(overlay.reimbursable.amountMilliunits)}`
                        : 'Marked reimbursable — no amount written'}
                </p>
            ) : null}
            {overlay && overlay.closeMatchCount > 0 && overlay.extractStatus !== 'gated' ? (
                <p className={classes.close}>
                    {overlay.closeMatchCount === 1 ? '1 close match' : `${overlay.closeMatchCount} close matches`}
                </p>
            ) : null}
            {overlay ? (
                <Button
                    className={classes.detailsButton}
                    aria-haspopup="dialog"
                    rightSection={<IconChevronRight size={14} aria-hidden="true" />}
                    size="compact-sm"
                    variant="subtle"
                    onClick={() => {
                        setDetailId(overlay.id);
                    }}
                >
                    Receipt details
                </Button>
            ) : null}
            {error ? <p className={classes.error}>{error}</p> : null}
            <ReceiptDetailDialog
                receiptId={detailId}
                onClose={() => {
                    setDetailId(null);
                }}
            />
        </div>
    );
}

function extractStatusCopy(overlay: ReceiptOverlayModel): string {
    if (overlay.totalsDisagree) {
        return 'Printed totals don’t agree — won’t auto-bind.';
    }
    switch (overlay.extractStatus) {
        case 'pending':
            return 'Extracting line items…';
        case 'gated':
            return 'Extract matches the printed total.';
        case 'ungated':
            return ungatedCopy(overlay);
        case 'failed':
            return 'Couldn’t read this receipt.';
        case null:
            return 'Extract status unknown.';
    }
}

/** Says why the split looks the way it does when the read lines don't reach the printed total. */
function ungatedCopy(overlay: ReceiptOverlayModel): string {
    const read = overlay.readTotalMilliunits;
    if (read == null) {
        return 'Some line amounts couldn’t be read, so the split uses even shares.';
    }
    if (overlay.printedMilliunits == null || read === overlay.printedMilliunits) {
        return 'Amounts need a look before they can own cents.';
    }
    return `Lines add up to ${formatYnabAmount(read)} of the ${formatYnabAmount(overlay.printedMilliunits)} total; the difference is spread across the split.`;
}
