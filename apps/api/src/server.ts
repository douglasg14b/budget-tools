// First: switches console output to single-line JSON (LOG_FORMAT=json) before any other module loads.
import '@budget-tools/logging/json-console';
import 'reflect-metadata';

import { readFileSync } from 'node:fs';
import { createServer as createHttpsServer } from 'node:https';
import { pathToFileURL } from 'node:url';

import cookieParser from 'cookie-parser';
import type { NextFunction, Request, Response } from 'express';
import express from 'express';
import { ValidateError } from 'tsoa';
import { getAppDatabase } from './data-persistence/database';
import {
    API_LISTEN_HOST,
    API_PORT,
    API_TLS_ENABLED,
    CATEGORIZATION_QUEUE_CACHE_DIR,
    getApiTlsCertPath,
    getApiTlsKeyPath,
    OPENROUTER_MODEL,
    OPENROUTER_RECEIPT_REPAIR_MODEL,
    OPENROUTER_RECEIPT_RETRY_MODEL,
    RECEIPTS_JSON_BODY_LIMIT,
} from './environment';
import { describeAmazonOrdersSource } from './features/amazonOrders/getAmazonOrdersSource';
import { startAmazonSyncScheduler } from './features/amazonOrders/startAmazonSyncScheduler';
import { apiOriginHeaderMiddleware } from './features/auth/apiOriginHeader';
import { authMiddleware } from './features/auth/authMiddleware';
import { deleteExpiredSessions } from './features/auth/data/authRepo';
import { QueryValidationError } from './features/categorization/filterQueue';
import { LlmSuggestError } from './features/categorization/llm/LlmSuggestError';
import { assertOpenRouterModelsRegistered } from './features/categorization/llm/openRouterModelProfiles';
import { clearLlmOverlayCache } from './features/categorization/llm/overlayCache';
import { PredictJsonError } from './features/categorization/predictJson';
import { sweepPendingReceiptExtracts } from './features/receipts/extractStoredReceipt';
import { startReceiptBindingSweeper } from './features/receipts/startReceiptBindingSweeper';
import { HttpError } from './features/travelWindows/HttpError';
import { startOutboundSyncFlusher } from './features/ynabSync/flush/startOutboundSyncFlusher';
import { RegisterRoutes } from './generated/routes';
import { isPayloadTooLargeError, receiptsJsonBodyTooLargeMessage } from './payloadTooLarge';
import { getRequestId, requestContextMiddleware } from './services/requestContext';

export const app = express();
// First, so every response this API sends is distinguishable from one Cloudflare Access sent.
app.use(apiOriginHeaderMiddleware);
app.use(requestContextMiddleware);
app.use(cookieParser());
app.use(express.json({ limit: RECEIPTS_JSON_BODY_LIMIT }));

// Default-deny: every route registered below requires a session except the handful named in
// `features/auth/publicRoutes.ts` (health, login, logout).
app.use(authMiddleware);

RegisterRoutes(app);

function requestBodyTransactionId(request: Request): string | undefined {
    const body = request.body;
    if (!body || typeof body !== 'object' || !('transactionId' in body)) {
        return undefined;
    }
    return typeof body.transactionId === 'string' ? body.transactionId : undefined;
}

function causeText(cause: unknown): string | undefined {
    if (cause instanceof Error) {
        return cause.stack ?? cause.message;
    }
    if (cause === undefined) {
        return undefined;
    }
    return String(cause);
}

function errorHandler(error: unknown, request: Request, response: Response, _next: NextFunction): void {
    if (isPayloadTooLargeError(error)) {
        response.status(413).json({
            message: receiptsJsonBodyTooLargeMessage(),
        });
        return;
    }

    if (error instanceof ValidateError) {
        response.status(422).json({
            details: error?.fields,
            message: 'Validation failed',
        });
        return;
    }

    if (error instanceof QueryValidationError) {
        response.status(422).json({
            message: error.message,
        });
        return;
    }

    if (error instanceof HttpError) {
        response.status(error.statusCode).json({
            message: error.message,
        });
        return;
    }

    if (error instanceof LlmSuggestError) {
        console.error('LLM suggest failed', {
            cause: causeText(error.cause),
            message: error.message,
            method: request.method,
            path: request.originalUrl,
            requestId: getRequestId(),
            statusCode: error.statusCode,
            transactionId: requestBodyTransactionId(request),
        });
        response.status(error.statusCode).json({
            message: error.message,
        });
        return;
    }

    if (error instanceof PredictJsonError) {
        response.status(503).json({
            message: error.message,
        });
        return;
    }

    console.error('API request failed', {
        error: error instanceof Error ? (error.stack ?? error.message) : String(error),
        // An S3 HEAD error has no body, so the SDK can only say "UnknownError". The HTTP status
        // is the one thing that tells a rejected credential (403) from a dead backend (5xx).
        s3: s3ErrorDetail(error),
        method: request.method,
        path: request.originalUrl,
        requestId: getRequestId(),
    });
    response.status(500).json({
        message: error instanceof Error ? error.message : 'Unknown server error',
    });
}

app.use(errorHandler);

/** The HTTP-level facts an AWS SDK error carries beyond its (often useless) name and message. */
function s3ErrorDetail(error: unknown): Record<string, unknown> | undefined {
    if (!error || typeof error !== 'object' || !('$metadata' in error)) {
        return undefined;
    }
    const metadata = error.$metadata as { httpStatusCode?: number; requestId?: string; attempts?: number } | undefined;
    return {
        name: 'name' in error ? error.name : undefined,
        httpStatusCode: metadata?.httpStatusCode,
        requestId: metadata?.requestId,
        attempts: metadata?.attempts,
    };
}

async function start(): Promise<void> {
    console.log('API starting');
    // Fail at boot, not on the first receipt or classify call, when a configured model has no profile.
    assertOpenRouterModelsRegistered({
        OPENROUTER_MODEL,
        OPENROUTER_RECEIPT_REPAIR_MODEL,
        OPENROUTER_RECEIPT_RETRY_MODEL,
    });
    await getAppDatabase();
    const sweptSessions = await deleteExpiredSessions(new Date());
    if (sweptSessions > 0) {
        console.log(`Swept ${sweptSessions} expired session(s)`);
    }
    await clearLlmOverlayCache(CATEGORIZATION_QUEUE_CACHE_DIR);
    startOutboundSyncFlusher();
    await sweepPendingReceiptExtracts();
    startReceiptBindingSweeper();
    startAmazonSyncScheduler();
    listen();
}

/**
 * Binds the listener, over TLS when `API_TLS_ENABLED`.
 *
 * The certificate is read synchronously and deliberately left unguarded: if TLS is switched on but
 * the cert is missing, the process must die loudly rather than silently fall back to plaintext —
 * a silent downgrade is exactly the failure this feature exists to prevent.
 */
function listen(): void {
    const onReady = (scheme: string) => () => {
        console.log(`API listening on ${scheme}://${API_LISTEN_HOST}:${API_PORT}`);
        console.log(`Amazon source ${describeAmazonOrdersSource()}`);
    };

    if (!API_TLS_ENABLED) {
        app.listen(API_PORT, API_LISTEN_HOST, onReady('http'));
        return;
    }

    const credentials = {
        cert: readFileSync(getApiTlsCertPath()),
        key: readFileSync(getApiTlsKeyPath()),
    };
    createHttpsServer(credentials, app).listen(API_PORT, API_LISTEN_HOST, onReady('https'));
}

/**
 * Only boot when run as the entrypoint. Importing this module for its `app` (the auth loop
 * verification script does exactly that) must not bind the API port or start the background
 * flusher and receipt sweep.
 */
const isEntrypoint = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isEntrypoint) {
    void start().catch((error: unknown) => {
        console.error(error);
        process.exit(1);
    });
}
