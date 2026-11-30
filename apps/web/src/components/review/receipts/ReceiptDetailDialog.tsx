import { Modal } from '@mantine/core';

import classes from './ReceiptDetailDialog.module.css';
import { ReceiptDetailScreen } from './ReceiptDetailScreen';
import lightboxClasses from './ReceiptImageLightbox.module.css';

type ReceiptDetailDialogProps = {
    /** Null keeps the dialog closed. */
    readonly receiptId: string | null;
    readonly onClose: () => void;
};

/** A receipt's detail page over the current screen, so closing it returns to exactly where you were. */
export function ReceiptDetailDialog({ receiptId, onClose }: ReceiptDetailDialogProps) {
    // Mantine hears Escape on the window, so it reaches every open modal. While the detail's own photo
    // lightbox is stacked on top, Escape belongs to it; leave this dialog open.
    function closeUnlessCovered(): void {
        if (document.querySelectorAll('[role="dialog"]').length > 1) {
            return;
        }
        onClose();
    }

    return (
        <Modal
            fullScreen
            opened={receiptId !== null}
            padding={0}
            title="Receipt"
            classNames={{
                overlay: lightboxClasses.overlay,
                content: lightboxClasses.content,
                header: lightboxClasses.header,
                title: lightboxClasses.title,
                body: lightboxClasses.body,
                close: lightboxClasses.close,
            }}
            onClose={closeUnlessCovered}
        >
            <div className={classes.frame}>
                {receiptId ? (
                    <ReceiptDetailScreen backLabel="Back to classifying" receiptId={receiptId} onBack={onClose} />
                ) : null}
            </div>
        </Modal>
    );
}
