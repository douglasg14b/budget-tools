import { useLocation, useNavigate, useParams } from 'react-router-dom';

import { ReceiptDetailScreen } from '../components/review/receipts/ReceiptDetailScreen';
import { isFromReceiptsInbox, receiptsInboxBackTarget } from '../components/review/receipts/receiptsInboxBack';
import classes from './ReceiptsPage.module.css';

export function ReceiptDetailPage() {
    const { receiptId = '' } = useParams();
    const location = useLocation();
    const navigate = useNavigate();

    function goToInbox(): void {
        const target = receiptsInboxBackTarget({
            search: location.search,
            fromInbox: isFromReceiptsInbox(location.state),
        });
        if (target.kind === 'history') {
            void navigate(-1);
            return;
        }
        void navigate({ pathname: target.pathname, search: target.search });
    }

    return (
        <div className={classes.page}>
            <ReceiptDetailScreen backLabel="Back to receipts" receiptId={receiptId} onBack={goToInbox} />
        </div>
    );
}
