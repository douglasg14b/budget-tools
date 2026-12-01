import type {
    AmazonSplitOverlayDto,
    CategorizationQueueItemDto,
    CategoryOptionDto,
    PayeeSuggestionDto,
    YnabFlagColor,
} from '@budget-tools/web-sdk';
import { ActionIcon, Button, Loader, Select, Tooltip, UnstyledButton } from '@mantine/core';
import { IconRefresh } from '@tabler/icons-react';
import { useState } from 'react';

import { FlagChips } from '../FlagChips';
import { formatConfidence } from '../formatConfidence';
import { formatTransactionDate } from '../formatTransactionDate';
import { formatYnabAmount } from '../formatYnabAmount';
import { ProposalDetails } from '../ProposalDetails';
import { alternativeOptions } from './alternativeOptions';
import { ClassifyAmazonContext } from './ClassifyAmazonContext';
import { ClassifyNote } from './ClassifyNote';
import { ClassifyPayee } from './ClassifyPayee';
import { ClassifyReceiptCapture } from './ClassifyReceiptCapture';
import { ClassifyReceiptContext } from './ClassifyReceiptContext';
import { ClassifySplitEditor } from './ClassifySplitEditor';
import classes from './ClassifyStage.module.css';
import { ClearedBadge } from './ClearedBadge';
import { CLASSIFY_KEY_LABELS } from './classifyKeys';
import type { CategoryChoice, CategorySelectGroup } from './flattenCategoryChoices';
import { formatCategoryLabel } from './formatCategoryLabel';
import { CERTAIN_EXPLANATION, isCertainProposal } from './isCertainProposal';
import type { DisplayedNote } from './noteDrafts';
import { originalImportName } from './originalImportName';
import { PeriodicBadge } from './PeriodicBadge';
import type { AnnotateSessionDecision, SessionDecision } from './sessionDecisions';
import { decisionCategoryId, decisionCategoryName, isSplitDecision } from './sessionDecisions';
import type { SplitLine } from './splitLines';
import { validateSplitLines } from './splitLines';
import type { ReceiptCaptureState } from './useReceiptCapture';
import type { ReceiptOverlayModel } from './useReceiptOverlay';
import type { YnabFlagOption } from './ynabFlagOptions';
import { ynabFlagLabel } from './ynabFlagOptions';

type ClassifyStageProps = {
    /** `external` drops Accept / Reject because the caller pins them to a thumb bar. */
    actions?: 'inline' | 'external';
    assignableIds: ReadonlySet<string>;
    categoryGroups: readonly CategorySelectGroup[];
    choicesById: ReadonlyMap<string, CategoryChoice>;
    decision: SessionDecision | undefined;
    flagOptions: readonly YnabFlagOption[];
    item: CategorizationQueueItemDto;
    llmAsking?: boolean;
    llmError?: string | null;
    note: DisplayedNote;
    /** The reviewer changed the memo or flag, so Flag & skip has something to save. */
    noteDirty: boolean;
    onAccept: () => void;
    onAnnotate: () => void;
    onBeginSplit: () => void;
    onCancelSplit: () => void;
    onChangeFlag: (flagColor: YnabFlagColor | null) => void;
    onChangeMemo: (memo: string) => void;
    onChangeSplit: (lines: readonly SplitLine[]) => void;
    onCommitPayee: (name: string) => void;
    onDismissRename: () => void;
    onPickCategoryId: (categoryId: string) => void;
    onPickOption: (option: CategoryOptionDto) => void;
    onReject: () => void;
    onRetryLlm?: () => void;
    onUndo: () => void;
    payee: string;
    rename: PayeeSuggestionDto | null;
    retryingLlm?: boolean;
    retryLlmError?: string | null;
    scoreError?: string | null;
    scoring?: boolean;
    splitLines?: readonly SplitLine[];
    amazon?: {
        overlay: AmazonSplitOverlayDto | undefined;
        asking: boolean;
        error: string | null;
        syncing: boolean;
        onSync: () => void;
    };
    receipt?: {
        overlay: ReceiptOverlayModel | undefined;
        asking: boolean;
        categorizing?: boolean;
        error: string | null;
        capture: ReceiptCaptureState | null;
    };
};

export function ClassifyStage({
    actions = 'inline',
    assignableIds,
    categoryGroups,
    choicesById,
    decision,
    flagOptions,
    item,
    llmAsking = false,
    llmError = null,
    note,
    noteDirty,
    onAccept,
    onAnnotate,
    onBeginSplit,
    onCancelSplit,
    onChangeFlag,
    onChangeMemo,
    onChangeSplit,
    onCommitPayee,
    onDismissRename,
    onPickCategoryId,
    onPickOption,
    onReject,
    onRetryLlm,
    onUndo,
    payee,
    rename,
    retryingLlm = false,
    retryLlmError = null,
    scoreError = null,
    scoring = false,
    splitLines,
    amazon,
    receipt,
}: ClassifyStageProps) {
    const { transaction, proposal } = item;
    const originalName = originalImportName(transaction);
    const suggestion = formatCategoryLabel(
        proposal?.suggestedCategory ?? null,
        proposal?.suggestedCategoryGroup ?? null,
    );
    const certain = isCertainProposal(proposal);
    const amazonLines = amazon?.overlay?.lines ?? [];
    const amazonSuggestion =
        amazonLines.length === 0
            ? null
            : amazon?.overlay?.collapsed
              ? formatCategoryLabel(amazonLines[0]?.categoryName ?? null, amazonLines[0]?.categoryGroup ?? null)
              : `Split · ${amazonLines.length} lines`;
    const splitError = splitLines ? validateSplitLines(splitLines, transaction.amount, assignableIds) : null;
    const canAccept = canAcceptStage(item, splitLines, assignableIds);
    const alternatives = alternativeOptions(proposal);
    // Keyed by transaction so moving to the next card closes a box opened on this one.
    const [noteOpenFor, setNoteOpenFor] = useState<string | null>(null);
    const noteRequested = noteOpenFor === transaction.id;
    const memoOpen = Boolean(note.memo) || noteRequested;
    const canAddNote = !decision && !memoOpen;

    return (
        <section className={classes.stage} data-certain={certain || undefined}>
            <p className={classes.context}>
                <span className={classes.contextMeta}>
                    <span>{formatTransactionDate(transaction.date)}</span>
                    {transaction.accountName ? (
                        <>
                            <span className={classes.contextSep} aria-hidden="true">
                                ·
                            </span>
                            <span>{transaction.accountName}</span>
                        </>
                    ) : null}
                </span>
                {originalName ? <span className={classes.originalName}>{originalName}</span> : null}
            </p>
            <header className={classes.hero}>
                <div className={classes.heroIdentity}>
                    <ClassifyPayee
                        payee={payee}
                        rename={rename}
                        onCommit={onCommitPayee}
                        onDismissRename={onDismissRename}
                    />
                    {proposal?.periodicMatch ? (
                        <PeriodicBadge
                            conflict={proposal.flags.isPeriodicConflict}
                            current={transaction}
                            match={proposal.periodicMatch}
                            relatedTransactions={item.relatedTransactions}
                        />
                    ) : null}
                    <ClearedBadge cleared={transaction.cleared} />
                </div>
                <p className={classes.amount} data-inflow={transaction.amount >= 0 || undefined}>
                    {formatYnabAmount(transaction.amount)}
                </p>
            </header>
            <ClassifyNote
                flagOptions={flagOptions}
                focusMemo={noteRequested}
                memoOpen={memoOpen}
                note={note}
                readOnly={Boolean(decision)}
                onChangeFlag={onChangeFlag}
                onChangeMemo={onChangeMemo}
                onMemoBlur={() => {
                    // An opened-but-empty box folds back to the link.
                    if (!note.memo) {
                        setNoteOpenFor(null);
                    }
                }}
            />

            {!splitLines || canAddNote ? (
                <div className={classes.cardLinks}>
                    {splitLines ? null : (
                        <UnstyledButton className={classes.cardLink} onClick={onBeginSplit}>
                            Split this charge
                        </UnstyledButton>
                    )}
                    {canAddNote ? (
                        <UnstyledButton
                            className={classes.cardLink}
                            onClick={() => {
                                setNoteOpenFor(transaction.id);
                            }}
                        >
                            Add note
                        </UnstyledButton>
                    ) : null}
                </div>
            ) : null}

            {splitLines ? (
                <ClassifySplitEditor
                    categoryGroups={categoryGroups}
                    choicesById={choicesById}
                    error={splitError}
                    lines={splitLines}
                    transactionAmount={transaction.amount}
                    onChange={onChangeSplit}
                    onClose={onCancelSplit}
                />
            ) : null}

            <div className={classes.verdict}>
                <p className={classes.verdictLabel}>Suggestion</p>
                {onRetryLlm && proposal && !amazonSuggestion && !scoring && !llmAsking ? (
                    <Tooltip label="Retry LLM categorization">
                        <ActionIcon
                            aria-label="Retry LLM categorization"
                            className={classes.retryLlm}
                            loading={retryingLlm}
                            size="sm"
                            variant="subtle"
                            onClick={onRetryLlm}
                        >
                            <IconRefresh size={16} />
                        </ActionIcon>
                    </Tooltip>
                ) : null}
                <p className={amazonSuggestion || suggestion ? classes.verdictCategory : classes.verdictEmpty}>
                    {scoring ? (
                        <span className={classes.scoringLabel}>
                            <Loader size={16} color="gray" />
                            Scoring…
                        </span>
                    ) : (
                        (amazonSuggestion ?? suggestion ?? 'None')
                    )}
                </p>
                {proposal && !amazonSuggestion ? (
                    <p className={classes.verdictMeta}>
                        <span className={classes.confidence}>{formatConfidence(proposal.confidence)}</span>
                        {certain ? (
                            <Tooltip label={CERTAIN_EXPLANATION}>
                                <span className={classes.certain}>Certain</span>
                            </Tooltip>
                        ) : null}
                    </p>
                ) : null}
                {scoreError && !proposal && !scoring ? <p className={classes.llmBanner}>{scoreError}</p> : null}
                {llmAsking && !amazon?.asking ? (
                    <p className={classes.llmBanner}>
                        <Loader size={14} color="gray" />
                        Asking LLM…
                    </p>
                ) : null}
                {llmError && !llmAsking ? <p className={classes.llmBanner}>{llmError}</p> : null}
                {retryLlmError && !retryingLlm ? <p className={classes.llmBanner}>{retryLlmError}</p> : null}
                {amazon?.asking && !amazon.overlay ? (
                    <p className={classes.llmBanner}>
                        <Loader size={14} color="gray" />
                        Loading Amazon order…
                    </p>
                ) : null}
                {receipt?.asking && !receipt.overlay ? (
                    <p className={classes.llmBanner}>
                        <Loader size={14} color="gray" />
                        Looking up receipt…
                    </p>
                ) : null}
                {receipt?.categorizing && receipt.overlay && !splitLines && !decision ? (
                    <p className={classes.llmBanner}>
                        <Loader size={14} color="gray" />
                        Categorizing receipt lines…
                    </p>
                ) : null}
            </div>
            {proposal ? (
                <FlagChips
                    flags={proposal.flags}
                    hide={['isPeriodic', 'isPeriodicConflict']}
                    travelWindow={proposal.travelWindow}
                />
            ) : null}

            {decision ? (
                <p className={classes.decision} data-action={decision.action}>
                    {formatDecision(decision, flagOptions)}
                    <UnstyledButton className={classes.undoInline} onClick={onUndo}>
                        Undo
                    </UnstyledButton>
                </p>
            ) : null}

            <div className={classes.actions} data-external={actions === 'external' || undefined}>
                {actions === 'inline' ? (
                    <>
                        <Button className={classes.accept} size="md" disabled={!canAccept} onClick={onAccept}>
                            Accept
                            <kbd className={classes.kbd}>{CLASSIFY_KEY_LABELS.accept}</kbd>
                        </Button>
                        <Button className={classes.reject} size="md" variant="default" onClick={onReject}>
                            Reject
                            <kbd className={classes.kbd}>{CLASSIFY_KEY_LABELS.reject}</kbd>
                        </Button>
                    </>
                ) : null}
                <Tooltip label="Save the memo and flag without categorizing. It stays in the queue.">
                    <Button disabled={!noteDirty || Boolean(decision)} size="md" variant="subtle" onClick={onAnnotate}>
                        Flag & skip
                    </Button>
                </Tooltip>
            </div>

            {alternatives.length > 0 ? (
                <div className={classes.alts}>
                    <p className={classes.altsLabel}>Or</p>
                    <ol className={classes.options}>
                        {alternatives.map((option, index) => {
                            const label = formatCategoryLabel(option.category, option.categoryGroup) ?? option.category;
                            const selected =
                                decisionCategoryId(decision) === option.categoryId ||
                                (decisionCategoryName(decision) === option.category && !option.categoryId);
                            return (
                                <li key={`${option.rank}-${option.categoryId ?? option.category}`}>
                                    <UnstyledButton
                                        className={
                                            selected ? `${classes.option} ${classes.optionSelected}` : classes.option
                                        }
                                        tabIndex={-1}
                                        onClick={() => {
                                            onPickOption(option);
                                        }}
                                    >
                                        <kbd className={classes.optionKey}>{index + 1}</kbd>
                                        <span className={classes.optionLabel}>{label}</span>
                                    </UnstyledButton>
                                </li>
                            );
                        })}
                    </ol>
                </div>
            ) : null}

            <Select
                className={classes.catalog}
                data={[...categoryGroups]}
                nothingFoundMessage="No matching category"
                placeholder="Search another category"
                searchable
                size="sm"
                value={null}
                onChange={(categoryId) => {
                    if (!categoryId) {
                        return;
                    }
                    const choice = choicesById.get(categoryId);
                    if (choice) {
                        onPickCategoryId(choice.id);
                    }
                }}
            />

            {receipt?.capture ? <ClassifyReceiptCapture capture={receipt.capture} /> : null}

            {amazon && (amazon.overlay || amazon.error) ? (
                <div className={classes.contextDetails}>
                    <ClassifyAmazonContext
                        asking={false}
                        error={amazon.error}
                        overlay={amazon.overlay}
                        syncing={amazon.syncing}
                        onSync={amazon.onSync}
                    />
                </div>
            ) : null}

            {receipt && (receipt.overlay || receipt.error) ? (
                <div className={classes.contextDetails}>
                    <ClassifyReceiptContext error={receipt.error} overlay={receipt.overlay} />
                </div>
            ) : null}

            {proposal ? (
                <details className={classes.details}>
                    <summary className={classes.summary}>Why this suggestion</summary>
                    <ProposalDetails proposal={proposal} />
                </details>
            ) : null}
        </section>
    );
}

/** A valid split draft, or a suggestion to apply. */
export function canAcceptStage(
    item: CategorizationQueueItemDto,
    splitLines: readonly SplitLine[] | undefined,
    assignableIds: ReadonlySet<string>,
): boolean {
    if (splitLines) {
        return validateSplitLines(splitLines, item.transaction.amount, assignableIds) === null;
    }
    return Boolean(item.proposal?.suggestedCategory);
}

function formatDecision(decision: SessionDecision, flagOptions: readonly YnabFlagOption[]): string {
    if (isSplitDecision(decision)) {
        return `Split into ${decision.lines.length} lines`;
    }
    switch (decision.action) {
        case 'approved':
            return `Accepted ${formatCategoryLabel(decision.categoryName, decision.categoryGroup) ?? ''}`.trim();
        case 'changed':
            return `Changed to ${formatCategoryLabel(decision.categoryName, decision.categoryGroup) ?? 'a new category'}`;
        case 'rejected':
            return 'Rejected';
        case 'annotated':
            return formatAnnotation(decision, flagOptions);
    }
}

function formatAnnotation(decision: AnnotateSessionDecision, flagOptions: readonly YnabFlagOption[]): string {
    const parts: string[] = [];
    if (decision.flagColor !== undefined) {
        parts.push(decision.flagColor ? `${ynabFlagLabel(flagOptions, decision.flagColor)} flag` : 'flag cleared');
    }
    if (decision.memo !== undefined) {
        parts.push(decision.memo ? 'memo saved' : 'memo cleared');
    }
    return `Skipped · ${parts.join(', ')}`;
}
