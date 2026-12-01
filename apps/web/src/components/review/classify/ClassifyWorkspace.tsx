import type { CategorizationQueueItemDto, CategoryGroupDto } from '@budget-tools/web-sdk';
import { getYnabFlagsOptions } from '@budget-tools/web-sdk';
import { useQuery } from '@tanstack/react-query';
import type { MutableRefObject, ReactNode } from 'react';
import { useEffect, useRef } from 'react';

import { BackendErrorNotice } from '../../BackendErrorNotice';
import { shouldPrefetchMore, shouldPrefetchNewer } from '../shouldPrefetchMore';
import {
    canCaptureReceipt,
    selectAmazonPrefetchNeighbors,
    selectLlmPrefetchNeighbors,
    selectReceiptPrefetchNeighbors,
} from './applyLlmOverlay';
import { ClassifyFilmstrip } from './ClassifyFilmstrip';
import { ClassifyProgress } from './ClassifyProgress';
import { ClassifyShortcuts } from './ClassifyShortcuts';
import { ClassifyStage, canAcceptStage } from './ClassifyStage';
import classes from './ClassifyWorkspace.module.css';
import { hasNoteChanges } from './decisionNote';
import { isAmazonTransaction } from './isAmazonTransaction';
import { usePracticeReceipts } from './PracticeReceiptsContext';
import { remainingItems } from './sessionDecisions';
import { splitLinesFromReceiptDraft } from './splitLines';
import { useAmazonSplitOverlay } from './useAmazonSplitOverlay';
import type { ClassifySession } from './useClassifySession';
import { useClassifySession } from './useClassifySession';
import type { LiveClassification } from './useLiveClassification';
import { useLlmOverlay } from './useLlmOverlay';
import { usePredictWindow } from './usePredictWindow';
import { useReceiptCapture } from './useReceiptCapture';
import { useReceiptOverlay } from './useReceiptOverlay';
import { ynabFlagOptions } from './ynabFlagOptions';

type ClassifyWorkspaceProps = {
    categoryGroups: readonly CategoryGroupDto[];
    hasMoreNewer: boolean;
    hasMoreOlder: boolean;
    isExpandingNewer: boolean;
    isExpandingOlder: boolean;
    items: readonly CategorizationQueueItemDto[];
    onNeedNewer: () => void;
    onNeedOlder: () => void;
    onCurrentIdChange?: (transactionId: string | undefined) => void;
    requestedId?: string;
    live?: LiveClassification;
};

export function ClassifyWorkspace({
    categoryGroups,
    hasMoreNewer,
    hasMoreOlder,
    isExpandingNewer,
    isExpandingOlder,
    items,
    onCurrentIdChange,
    onNeedNewer,
    onNeedOlder,
    requestedId,
    live,
}: ClassifyWorkspaceProps) {
    const displayedItemRef = useRef<CategorizationQueueItemDto | undefined>(undefined);
    const classify = useClassifySession(items, categoryGroups, {
        displayedItemRef,
        live,
        navigate: 'remaining',
        onCurrentIdChange,
        requestedId,
    });

    return (
        <ClassifyFocus
            chrome="desktop"
            classify={classify}
            displayedItemRef={displayedItemRef}
            hasMoreNewer={hasMoreNewer}
            hasMoreOlder={hasMoreOlder}
            isExpandingNewer={isExpandingNewer}
            isExpandingOlder={isExpandingOlder}
            items={items}
            live={live}
            onNeedNewer={onNeedNewer}
            onNeedOlder={onNeedOlder}
        />
    );
}

type ClassifyFocusProps = {
    /**
     * `desktop` frames the card with progress, the queue rail and shortcuts. `mobile` renders the
     * card alone and leaves Accept / Reject to the full-screen sheet's thumb bar.
     */
    chrome: 'desktop' | 'mobile';
    classify: ClassifySession;
    /** The same ref handed to `useClassifySession`, so Accept applies the LLM overlay on screen. */
    displayedItemRef: MutableRefObject<CategorizationQueueItemDto | undefined>;
    hasMoreNewer: boolean;
    hasMoreOlder: boolean;
    isExpandingNewer: boolean;
    isExpandingOlder: boolean;
    items: readonly CategorizationQueueItemDto[];
    live?: LiveClassification;
    onNeedNewer: () => void;
    onNeedOlder: () => void;
    /** Mobile thumb bar. Rendered here because only this component knows the on-screen overlay. */
    renderActions?: (state: { canAccept: boolean }) => ReactNode;
};

/**
 * The focused-transaction card plus everything that enriches it (scoring, LLM, receipt and Amazon
 * overlays, receipt capture). The session is owned by the caller so a list and this card can
 * share one set of decisions.
 */
export function ClassifyFocus({
    chrome,
    classify,
    displayedItemRef,
    hasMoreNewer,
    hasMoreOlder,
    isExpandingNewer,
    isExpandingOlder,
    items,
    live,
    onNeedNewer,
    onNeedOlder,
    renderActions,
}: ClassifyFocusProps) {
    const { receipts: sessionReceipts, setReceipts: setSessionReceipts } = usePracticeReceipts();
    const amazonDismissedRef = useRef(new Set<string>());
    const receiptDismissedRef = useRef(new Set<string>());
    const current = classify.current;
    const currentDecided = Boolean(current && classify.session.byId[current.transaction.id]);
    const remaining = remainingItems(items, classify.session);
    const predict = usePredictWindow({ currentId: current?.transaction.id, items });
    const llmPrefetch = selectLlmPrefetchNeighbors(remaining, current?.transaction.id);
    const isLive = Boolean(live);
    const receiptPrefetch = selectReceiptPrefetchNeighbors(remaining, current?.transaction.id);
    const receipt = useReceiptOverlay({
        current,
        currentDecided,
        prefetchPrevious: receiptPrefetch.previous,
        prefetchNext: receiptPrefetch.next,
        live: isLive,
        sessionReceipts,
    });
    const overlay = useLlmOverlay({
        current,
        currentDecided,
        prefetchPrevious: llmPrefetch.previous,
        prefetchNext: llmPrefetch.next,
        receiptSkip: receipt.llmSkip,
    });
    const amazonPrefetch = selectAmazonPrefetchNeighbors(remaining, current?.transaction.id);
    const amazon = useAmazonSplitOverlay({
        current,
        currentDecided,
        prefetchPrevious: amazonPrefetch.previous,
        prefetchNext: amazonPrefetch.next,
    });
    const capture = useReceiptCapture({
        live: isLive,
        transactionId: current?.transaction.id ?? null,
        onPracticeReceipt: (row) => {
            setSessionReceipts((previous) => [
                ...previous.filter((existing) => existing.transactionId !== row.transactionId),
                row,
            ]);
        },
    });
    // A read like categories: Practice uses the same names, it only skips writes.
    const flagsQuery = useQuery({
        ...getYnabFlagsOptions(),
        staleTime: Number.POSITIVE_INFINITY,
        refetchOnWindowFocus: false,
    });
    const displayItem = overlay.item ?? current;
    displayedItemRef.current = displayItem;
    const beginSplitRef = useRef(classify.beginSplit);
    beginSplitRef.current = classify.beginSplit;
    // The on-screen suggestion (with the LLM overlay once it lands) fills a receipt draft's remainder.
    const displayProposalRef = useRef(displayItem?.proposal);
    displayProposalRef.current = displayItem?.proposal;
    const splitDraft = current ? classify.splitDrafts[current.transaction.id] : undefined;

    useEffect(() => {
        const overlayResult = amazon.overlay;
        const transactionId = current?.transaction.id;
        if (!current || !overlayResult || !transactionId || overlayResult.transactionId !== transactionId) {
            return;
        }
        if (overlayResult.lines.length === 0 || splitDraft || currentDecided) {
            return;
        }
        if (amazonDismissedRef.current.has(transactionId)) {
            return;
        }
        beginSplitRef.current(current, overlayResult.lines);
    }, [amazon.overlay, current, currentDecided, splitDraft]);

    useEffect(() => {
        const draft = receipt.splitDraft;
        const transactionId = current?.transaction.id;
        // A pre-picked category (a reimbursable share or receipt-line pick) is worth opening even as one line.
        const opens = draft?.kind === 'split' || Boolean(draft?.lines.some((line) => line.category));
        if (!current || !draft || !opens || !transactionId) {
            return;
        }
        if (isAmazonTransaction(current.transaction)) {
            return;
        }
        if (amazon.overlay?.lines.length) {
            return;
        }
        if (splitDraft || currentDecided || receiptDismissedRef.current.has(transactionId)) {
            return;
        }
        beginSplitRef.current(current, splitLinesFromReceiptDraft(draft, displayProposalRef.current));
    }, [amazon.overlay, current, currentDecided, receipt.splitDraft, splitDraft]);

    useEffect(() => {
        if (shouldPrefetchMore(classify.position, items.length, hasMoreOlder)) {
            onNeedOlder();
        }
        if (shouldPrefetchNewer(classify.position, hasMoreNewer)) {
            onNeedNewer();
        }
    }, [classify.position, hasMoreNewer, hasMoreOlder, items.length, onNeedNewer, onNeedOlder]);

    if (!current || !displayItem) {
        return null;
    }

    const currentId = current.transaction.id;
    const desktop = chrome === 'desktop';

    return (
        <div className={desktop ? classes.workspace : classes.mobile}>
            {classify.liveError ? <BackendErrorNotice error={new Error(classify.liveError)} /> : null}
            {desktop ? (
                <>
                    <ClassifyProgress
                        canGoNext={classify.canGoNext}
                        canGoPrevious={classify.canGoPrevious}
                        certainCount={classify.certainRemaining.length}
                        completeHint="Batch reviewed. Undo to go back."
                        hasMore={hasMoreOlder}
                        isExpanding={isExpandingOlder}
                        itemCount={items.length}
                        onAcceptAllCertain={classify.acceptAllCertain}
                        onNext={classify.goNext}
                        onPrevious={classify.goPrevious}
                        position={classify.position}
                        tally={classify.tally}
                    />
                    <ClassifyFilmstrip
                        currentId={currentId}
                        hasMoreNewer={hasMoreNewer}
                        hasMoreOlder={hasMoreOlder}
                        isExpandingNewer={isExpandingNewer}
                        isExpandingOlder={isExpandingOlder}
                        items={items}
                        session={classify.session}
                        onNeedNewer={onNeedNewer}
                        onNeedOlder={onNeedOlder}
                        onSelect={classify.setCurrentId}
                    />
                </>
            ) : null}
            <ClassifyStage
                actions={desktop ? 'inline' : 'external'}
                assignableIds={classify.assignableIds}
                categoryGroups={classify.selectGroups}
                choicesById={classify.choicesById}
                decision={classify.session.byId[currentId]}
                flagOptions={ynabFlagOptions(flagsQuery.data?.flags, displayItem.transaction)}
                item={displayItem}
                note={classify.note(displayItem)}
                noteDirty={hasNoteChanges(classify.noteFor(displayItem))}
                onAnnotate={classify.annotateCurrent}
                onChangeFlag={(flagColor) => {
                    classify.editFlag(currentId, flagColor);
                }}
                onChangeMemo={(memo) => {
                    classify.editMemo(currentId, memo);
                }}
                llmAsking={overlay.isPending}
                llmError={overlay.errorMessage}
                onRetryLlm={overlay.retry}
                retryingLlm={overlay.retrying}
                retryLlmError={overlay.retryError}
                payee={classify.payeeName(displayItem)}
                rename={classify.payeeRename(displayItem)}
                scoreError={predict.errorMessage}
                scoring={predict.isPending && !displayItem.proposal}
                splitLines={classify.splitDrafts[currentId]}
                amazon={
                    isAmazonTransaction(displayItem.transaction)
                        ? {
                              overlay: amazon.overlay?.transactionId === currentId ? amazon.overlay : undefined,
                              asking: amazon.isPending,
                              error: amazon.errorMessage ?? amazon.syncError,
                              syncing: amazon.syncing,
                              onSync: amazon.sync,
                          }
                        : undefined
                }
                receipt={
                    isAmazonTransaction(displayItem.transaction)
                        ? undefined
                        : {
                              overlay: receipt.overlay,
                              asking: receipt.isPending,
                              categorizing: receipt.isCategorizing,
                              error: receipt.errorMessage,
                              capture: canCaptureReceipt(displayItem) ? capture : null,
                          }
                }
                onAccept={classify.acceptCurrent}
                onBeginSplit={() => {
                    amazonDismissedRef.current.delete(currentId);
                    receiptDismissedRef.current.delete(currentId);
                    classify.beginSplit(displayItem);
                }}
                onCancelSplit={() => {
                    amazonDismissedRef.current.add(currentId);
                    receiptDismissedRef.current.add(currentId);
                    classify.cancelSplit(currentId);
                }}
                onChangeSplit={(lines) => {
                    classify.setSplitLines(currentId, lines);
                }}
                onCommitPayee={(name) => {
                    classify.commitPayee(currentId, name);
                }}
                onDismissRename={() => {
                    classify.dismissRename(currentId);
                }}
                onPickCategoryId={classify.pickCategoryId}
                onPickOption={classify.pickOption}
                onReject={classify.rejectCurrent}
                onUndo={classify.undo}
            />
            {desktop ? (
                <div className={classes.shortcuts}>
                    <ClassifyShortcuts certainAvailable={classify.certainRemaining.length > 0} />
                </div>
            ) : null}
            {renderActions?.({
                canAccept: canAcceptStage(displayItem, classify.splitDrafts[currentId], classify.assignableIds),
            })}
        </div>
    );
}

type ClassifyPeekProps = {
    classify: ClassifySession;
    item: CategorizationQueueItemDto;
};

/**
 * A neighbouring transaction's card as it will look once focused, for a carousel to slide in.
 * Inert: none of `ClassifyFocus`'s scoring or overlay fetches, and nothing on it can be pressed.
 */
export function ClassifyPeek({ classify, item }: ClassifyPeekProps) {
    const flagsQuery = useQuery({
        ...getYnabFlagsOptions(),
        staleTime: Number.POSITIVE_INFINITY,
        refetchOnWindowFocus: false,
    });
    const transactionId = item.transaction.id;

    return (
        <div className={classes.mobile}>
            <ClassifyStage
                actions="external"
                assignableIds={classify.assignableIds}
                categoryGroups={classify.selectGroups}
                choicesById={classify.choicesById}
                decision={classify.session.byId[transactionId]}
                flagOptions={ynabFlagOptions(flagsQuery.data?.flags, item.transaction)}
                item={item}
                note={classify.note(item)}
                noteDirty={hasNoteChanges(classify.noteFor(item))}
                payee={classify.payeeName(item)}
                rename={classify.payeeRename(item)}
                scoring={!item.proposal}
                splitLines={classify.splitDrafts[transactionId]}
                onAccept={ignore}
                onAnnotate={ignore}
                onBeginSplit={ignore}
                onCancelSplit={ignore}
                onChangeFlag={ignore}
                onChangeMemo={ignore}
                onChangeSplit={ignore}
                onCommitPayee={ignore}
                onDismissRename={ignore}
                onPickCategoryId={ignore}
                onPickOption={ignore}
                onReject={ignore}
                onUndo={ignore}
            />
        </div>
    );
}

function ignore(): void {
    // A peek is inert; its handlers are never reached.
}
