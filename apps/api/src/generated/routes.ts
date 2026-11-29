/* tslint:disable */
/* eslint-disable */
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import type { TsoaRoute } from '@tsoa/runtime';
import {  fetchMiddlewares, ExpressTemplateService } from '@tsoa/runtime';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { TravelWindowsController } from './../features/travelWindows/travelWindowsController';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { TravelBiasController } from './../features/travelWindows/travelBiasController';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { AccountsController } from './../features/travelWindows/accountsController';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { SpendChartController } from './../features/spendChart/spendChartController';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { ReceiptsController } from './../features/receipts/receiptsController';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { PeriodicSeriesController } from './../features/periodicSeries/periodicSeriesController';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { OperatingModeController } from './../features/operatingMode/operatingModeController';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { HealthController } from './../features/health/healthController';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { CategorizationController } from './../features/categorization/categorizationController';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { CategoriesController } from './../features/categories/categoriesController';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { AuthController } from './../features/auth/authController';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { AmazonOrdersController } from './../features/amazonOrders/amazonOrdersController';
import type { Request as ExRequest, Response as ExResponse, RequestHandler, Router } from 'express';



// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

const models: TsoaRoute.Models = {
    "TravelWindowKindDto": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["vacation"]},{"dataType":"enum","enums":["work"]}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TravelWindowAccountDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"name":{"dataType":"string","required":true},"id":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TravelWindowDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"accounts":{"dataType":"array","array":{"dataType":"refAlias","ref":"TravelWindowAccountDto"},"required":true},"location":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"endDate":{"dataType":"string","required":true},"startDate":{"dataType":"string","required":true},"kind":{"ref":"TravelWindowKindDto","required":true},"name":{"dataType":"string","required":true},"id":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TravelWindowsDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"windows":{"dataType":"array","array":{"dataType":"refAlias","ref":"TravelWindowDto"},"required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TravelWindowWriteDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"accounts":{"dataType":"array","array":{"dataType":"refAlias","ref":"TravelWindowAccountDto"},"required":true},"location":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"endDate":{"dataType":"string","required":true},"startDate":{"dataType":"string","required":true},"kind":{"ref":"TravelWindowKindDto","required":true},"name":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TravelBiasDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"enabled":{"dataType":"boolean","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "AccountDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"name":{"dataType":"string","required":true},"id":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "AccountsDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"accounts":{"dataType":"array","array":{"dataType":"refAlias","ref":"AccountDto"},"required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "SpendChartCategoryDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"dailyMilliunits":{"dataType":"array","array":{"dataType":"double"},"required":true},"totalMilliunits":{"dataType":"double","required":true},"windowDays":{"dataType":"double","required":true},"groupName":{"dataType":"string","required":true},"categoryName":{"dataType":"string","required":true},"categoryId":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "SpendChartDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"categories":{"dataType":"array","array":{"dataType":"refAlias","ref":"SpendChartCategoryDto"},"required":true},"days":{"dataType":"array","array":{"dataType":"string"},"required":true},"endDate":{"dataType":"string","required":true},"startDate":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CategorySmoothingDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"windowDays":{"dataType":"double","required":true},"categoryId":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CategorySmoothingWriteDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"windowDays":{"dataType":"integer","required":true,"validators":{"minimum":{"value":1},"maximum":{"value":365}}}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ReceiptExtractStatus": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["pending"]},{"dataType":"enum","enums":["gated"]},{"dataType":"enum","enums":["ungated"]},{"dataType":"enum","enums":["failed"]}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ReceiptBindSource": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["capture"]},{"dataType":"enum","enums":["manual"]},{"dataType":"enum","enums":["auto"]}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ReceiptBindCheckOutcome": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["bound"]},{"dataType":"enum","enums":["no-candidate"]},{"dataType":"enum","enums":["not-confirmed"]},{"dataType":"enum","enums":["ambiguous"]},{"dataType":"enum","enums":["jev-unavailable"]},{"dataType":"enum","enums":["lost-race"]}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ReceiptDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"bindCheckOutcome":{"dataType":"union","subSchemas":[{"ref":"ReceiptBindCheckOutcome"},{"dataType":"enum","enums":[null]}],"required":true},"bindCheckedAt":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"bindJevScore":{"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}],"required":true},"boundAt":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"bindSource":{"dataType":"union","subSchemas":[{"ref":"ReceiptBindSource"},{"dataType":"enum","enums":[null]}],"required":true},"hasProcessed":{"dataType":"boolean","required":true},"frameCount":{"dataType":"double","required":true},"totalsDisagree":{"dataType":"boolean","required":true},"contentHash":{"dataType":"string","required":true},"transactionId":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"extractCostUsd":{"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}],"required":true},"rawText":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"extractJson":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"extractStatus":{"ref":"ReceiptExtractStatus","required":true},"printedMilliunits":{"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}],"required":true},"purchaseDate":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"vendor":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"createdAt":{"dataType":"string","required":true},"id":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ReceiptsDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"nextCursor":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"receipts":{"dataType":"array","array":{"dataType":"refAlias","ref":"ReceiptDto"},"required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ReceiptBoundFilter": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["bound"]},{"dataType":"enum","enums":["unbound"]}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ReceiptIssue": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["unreadable"]},{"dataType":"enum","enums":["needs-look"]},{"dataType":"enum","enums":["flagged"]},{"dataType":"enum","enums":["extracting"]},{"dataType":"enum","enums":["bind-ambiguous"]},{"dataType":"enum","enums":["bind-not-confirmed"]},{"dataType":"enum","enums":["bind-jev-unavailable"]},{"dataType":"enum","enums":["bind-no-charge"]}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ReceiptIssueFilter": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["any"]},{"ref":"ReceiptIssue"}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateReceiptDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"transactionId":{"dataType":"string"},"processed":{"dataType":"string"},"frames":{"dataType":"array","array":{"dataType":"string"},"required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ClosePairReason": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["fuzzy-tip"]},{"dataType":"enum","enums":["blocked-exact"]}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ClosePairMatch": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"tipRatio":{"dataType":"double","required":true},"tipMilliunits":{"dataType":"double","required":true},"payeeSimilarity":{"dataType":"double","required":true},"reason":{"ref":"ClosePairReason","required":true},"transactionId":{"dataType":"string","required":true},"receiptId":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ReceiptMatchCloseDto": {
        "dataType": "refAlias",
        "type": {"ref":"ClosePairMatch","validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ReceiptBindCandidateDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"memo":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"categoryName":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"accountName":{"dataType":"string","required":true},"importPayeeNameOriginal":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"importPayeeName":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"payeeName":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"amount":{"dataType":"double","required":true},"date":{"dataType":"string","required":true},"id":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ReceiptSplitDraftSource": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["reimbursable"]},{"dataType":"enum","enums":["lines"]},{"dataType":"enum","enums":["equal-shares"]}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ReceiptSplitDraftCategoryDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"groupName":{"dataType":"string","required":true},"name":{"dataType":"string","required":true},"id":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ReceiptSplitDraftLineDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"category":{"ref":"ReceiptSplitDraftCategoryDto"},"memo":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"amountMilliunits":{"dataType":"double","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ReceiptSplitDraftDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"lines":{"dataType":"array","array":{"dataType":"refAlias","ref":"ReceiptSplitDraftLineDto"},"required":true},"source":{"ref":"ReceiptSplitDraftSource","required":true},"kind":{"dataType":"union","subSchemas":[{"dataType":"enum","enums":["single"]},{"dataType":"enum","enums":["split"]}],"required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ReceiptMatchDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"splitDraft":{"dataType":"union","subSchemas":[{"ref":"ReceiptSplitDraftDto"},{"dataType":"enum","enums":[null]}],"required":true},"bindCandidates":{"dataType":"array","array":{"dataType":"refAlias","ref":"ReceiptBindCandidateDto"},"required":true},"closeMatches":{"dataType":"array","array":{"dataType":"refAlias","ref":"ReceiptMatchCloseDto"},"required":true},"exactTransactionId":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"exactReceiptId":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"autoBind":{"dataType":"boolean","required":true},"amazonSkipped":{"dataType":"boolean","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "MatchPreviewReceiptDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"extractJson":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},"extractStatus":{"dataType":"union","subSchemas":[{"ref":"ReceiptExtractStatus"},{"dataType":"enum","enums":[null]}]},"totalsDisagree":{"dataType":"boolean","required":true},"printedMilliunits":{"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}],"required":true},"purchaseDate":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"vendor":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"id":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "MatchPreviewTransactionDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"importPayeeNameOriginal":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"importPayeeName":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"payeeName":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"amount":{"dataType":"double","required":true},"date":{"dataType":"string","required":true},"id":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "MatchPreviewDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"extraDays":{"dataType":"double"},"transaction":{"ref":"MatchPreviewTransactionDto"},"transactionId":{"dataType":"string"},"receipts":{"dataType":"array","array":{"dataType":"refAlias","ref":"MatchPreviewReceiptDto"},"required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ExtractPreviewResultDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"rawText":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"extractJson":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"totalsDisagree":{"dataType":"boolean","required":true},"printedMilliunits":{"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}],"required":true},"purchaseDate":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"vendor":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"extractStatus":{"dataType":"union","subSchemas":[{"ref":"ReceiptExtractStatus"},{"dataType":"enum","enums":[null]}],"required":true},"droppedAsAmazon":{"dataType":"boolean","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ExtractPreviewDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"processed":{"dataType":"string"},"frames":{"dataType":"array","array":{"dataType":"string"},"required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "PatchReceiptLineDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"quantity":{"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},"amountMilliunits":{"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},"name":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "PatchReceiptReimbursableDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"amountMilliunits":{"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}],"required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "PatchReceiptDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"reimbursable":{"dataType":"union","subSchemas":[{"ref":"PatchReceiptReimbursableDto"},{"dataType":"enum","enums":[null]}]},"lines":{"dataType":"array","array":{"dataType":"refAlias","ref":"PatchReceiptLineDto"},"required":true},"tipMilliunits":{"dataType":"double"},"discountMilliunits":{"dataType":"double","required":true},"taxMilliunits":{"dataType":"double","required":true},"printedMilliunits":{"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}],"required":true},"purchaseDate":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"vendor":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "BindReceiptDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"transactionId":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "PeriodicCadence": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["Weekly"]},{"dataType":"enum","enums":["Biweekly"]},{"dataType":"enum","enums":["Monthly"]},{"dataType":"enum","enums":["Quarterly"]},{"dataType":"enum","enums":["Yearly"]}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TransactionClearedStatus": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["uncleared"]},{"dataType":"enum","enums":["cleared"]},{"dataType":"enum","enums":["reconciled"]}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "YnabFlagColor": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["red"]},{"dataType":"enum","enums":["orange"]},{"dataType":"enum","enums":["yellow"]},{"dataType":"enum","enums":["green"]},{"dataType":"enum","enums":["blue"]},{"dataType":"enum","enums":["purple"]}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TransactionDetailDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"importPayeeNameOriginal":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"importPayeeName":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"importId":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"categoryName":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"categoryId":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"payeeName":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"payeeId":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"accountName":{"dataType":"string","required":true},"accountId":{"dataType":"string","required":true},"flagName":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"flagColor":{"dataType":"union","subSchemas":[{"ref":"YnabFlagColor"},{"dataType":"enum","enums":[null]}],"required":true},"approved":{"dataType":"boolean","required":true},"cleared":{"ref":"TransactionClearedStatus","required":true},"memo":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"amount":{"dataType":"double","required":true},"date":{"dataType":"string","required":true},"id":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "PeriodicSeriesDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"relatedTransactions":{"dataType":"array","array":{"dataType":"refAlias","ref":"TransactionDetailDto"},"required":true},"relatedTransactionIds":{"dataType":"array","array":{"dataType":"string"},"required":true},"cadenceFit":{"dataType":"double","required":true},"categoryStable":{"dataType":"boolean","required":true},"categoryVoteShare":{"dataType":"double","required":true},"category":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"expectedNextDate":{"dataType":"string","required":true},"lastDate":{"dataType":"string","required":true},"medianAmount":{"dataType":"double","required":true},"occurrenceCount":{"dataType":"double","required":true},"cadence":{"ref":"PeriodicCadence","required":true},"payeeName":{"dataType":"string","required":true},"id":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "PeriodicSeriesListDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"series":{"dataType":"array","array":{"dataType":"refAlias","ref":"PeriodicSeriesDto"},"required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "OperatingModeDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"mode":{"dataType":"union","subSchemas":[{"dataType":"enum","enums":["practice"]},{"dataType":"enum","enums":["live"]}],"required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "HealthDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"ok":{"dataType":"enum","enums":[true],"required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "QueueSummaryDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"blocked":{"dataType":"double","required":true},"review":{"dataType":"double","required":true},"suggested":{"dataType":"double","required":true},"autoApply":{"dataType":"double","required":true},"total":{"dataType":"double","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ApprovalTier": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["AutoApply"]},{"dataType":"enum","enums":["Suggested"]},{"dataType":"enum","enums":["Review"]},{"dataType":"enum","enums":["Blocked"]}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CategorizationFlagsDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"isTravelWindow":{"dataType":"boolean","required":true},"isPeriodicConflict":{"dataType":"boolean","required":true},"isPeriodic":{"dataType":"boolean","required":true},"requiresManualReview":{"dataType":"boolean","required":true},"isExcluded":{"dataType":"boolean","required":true},"isNovelImport":{"dataType":"boolean","required":true},"isAmbiguous":{"dataType":"boolean","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CategorizationMethod": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["ImportAmountLookup"]},{"dataType":"enum","enums":["ImportLookup"]},{"dataType":"enum","enums":["PayeeIdLookup"]},{"dataType":"enum","enums":["CanonicalPayeeLookup"]},{"dataType":"enum","enums":["PayeeClusterLookup"]},{"dataType":"enum","enums":["PayeeModel"]},{"dataType":"enum","enums":["HierarchicalModel"]},{"dataType":"enum","enums":["CategoryModel"]},{"dataType":"enum","enums":["PeriodicSeriesLookup"]},{"dataType":"enum","enums":["Consensus"]},{"dataType":"enum","enums":["LlmCategorization"]},{"dataType":"enum","enums":["TravelWindow"]},{"dataType":"enum","enums":["Excluded"]},{"dataType":"enum","enums":["ManualReview"]},{"dataType":"enum","enums":["None"]}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CategorizationRouteReason": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["None"]},{"dataType":"enum","enums":["ExcludedPayee"]},{"dataType":"enum","enums":["ExcludedCheck"]},{"dataType":"enum","enums":["AmbiguousMerchant"]},{"dataType":"enum","enums":["UntrainedCategory"]},{"dataType":"enum","enums":["NovelImportString"]},{"dataType":"enum","enums":["LowConfidence"]}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ProposalGapReason": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["None"]},{"dataType":"enum","enums":["AmbiguousMerchant"]},{"dataType":"enum","enums":["InsufficientAgreement"]},{"dataType":"enum","enums":["TwoMethodSuggestion"]},{"dataType":"enum","enums":["SingleMethodSuggestion"]},{"dataType":"enum","enums":["ImportAmountNearMiss"]},{"dataType":"enum","enums":["NoQualifiedSignals"]},{"dataType":"enum","enums":["LlmSuggestion"]},{"dataType":"enum","enums":["Excluded"]},{"dataType":"enum","enums":["PeriodicConflict"]}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "MethodSignalDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"confidence":{"dataType":"double","required":true},"category":{"dataType":"string","required":true},"method":{"ref":"CategorizationMethod","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CategoryOptionDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"supportingMethods":{"dataType":"array","array":{"dataType":"refAlias","ref":"MethodSignalDto"},"required":true},"confidence":{"dataType":"double","required":true},"categoryId":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"categoryGroup":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"category":{"dataType":"string","required":true},"rank":{"dataType":"double","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ConfidenceIntervalDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"spread":{"dataType":"double","required":true},"third":{"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}],"required":true},"second":{"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}],"required":true},"top":{"dataType":"double","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "PayeeResolutionMethod": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["ExactLookup"]},{"dataType":"enum","enums":["ClusterLookup"]},{"dataType":"enum","enums":["Model"]},{"dataType":"enum","enums":["Llm"]},{"dataType":"enum","enums":["Unresolved"]}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "PayeeSuggestionDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"needsRename":{"dataType":"boolean","required":true},"confidence":{"dataType":"double","required":true},"method":{"ref":"PayeeResolutionMethod","required":true},"name":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "PeriodicMatchDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"cadenceFit":{"dataType":"double","required":true},"relatedTransactionIds":{"dataType":"array","array":{"dataType":"string"},"required":true},"categoryVoteShare":{"dataType":"double","required":true},"category":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"lastDate":{"dataType":"string","required":true},"medianAmount":{"dataType":"double","required":true},"occurrenceCount":{"dataType":"double","required":true},"cadence":{"ref":"PeriodicCadence","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TravelLocationMatch": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["match"]},{"dataType":"enum","enums":["mismatch"]},{"dataType":"enum","enums":["unknown"]},{"dataType":"enum","enums":["unspecified"]}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TravelWindowHitDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"merchantCity":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"locationMatch":{"ref":"TravelLocationMatch","required":true},"location":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"targetCategory":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"kind":{"dataType":"union","subSchemas":[{"dataType":"enum","enums":["vacation"]},{"dataType":"enum","enums":["work"]}],"required":true},"name":{"dataType":"string","required":true},"id":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CategorizationProposalDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"travelWindow":{"dataType":"union","subSchemas":[{"ref":"TravelWindowHitDto"},{"dataType":"enum","enums":[null]}],"required":true},"periodicMatch":{"dataType":"union","subSchemas":[{"ref":"PeriodicMatchDto"},{"dataType":"enum","enums":[null]}],"required":true},"notes":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"payeeSuggestion":{"dataType":"union","subSchemas":[{"ref":"PayeeSuggestionDto"},{"dataType":"enum","enums":[null]}],"required":true},"resolvedPayee":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"featureText":{"dataType":"string","required":true},"confidenceInterval":{"ref":"ConfidenceIntervalDto","required":true},"options":{"dataType":"array","array":{"dataType":"refAlias","ref":"CategoryOptionDto"},"required":true},"agreeingSignals":{"dataType":"array","array":{"dataType":"refAlias","ref":"MethodSignalDto"},"required":true},"signals":{"dataType":"array","array":{"dataType":"refAlias","ref":"MethodSignalDto"},"required":true},"gapReason":{"ref":"ProposalGapReason","required":true},"routeReason":{"ref":"CategorizationRouteReason","required":true},"method":{"ref":"CategorizationMethod","required":true},"confidence":{"dataType":"double","required":true},"suggestedCategoryId":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"suggestedCategoryGroup":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"suggestedCategory":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"flags":{"ref":"CategorizationFlagsDto","required":true},"tier":{"ref":"ApprovalTier","required":true},"transactionId":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CategorizationQueueItemDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"relatedTransactions":{"dataType":"array","array":{"dataType":"refAlias","ref":"TransactionDetailDto"},"required":true},"proposal":{"dataType":"union","subSchemas":[{"ref":"CategorizationProposalDto"},{"dataType":"enum","enums":[null]}],"required":true},"transaction":{"ref":"TransactionDetailDto","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CategorizationQueueDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"items":{"dataType":"array","array":{"dataType":"refAlias","ref":"CategorizationQueueItemDto"},"required":true},"hasMoreOlder":{"dataType":"boolean","required":true},"hasMoreNewer":{"dataType":"boolean","required":true},"hasMore":{"dataType":"boolean","required":true},"scoredCount":{"dataType":"double","required":true},"pendingCount":{"dataType":"double","required":true},"llm":{"dataType":"boolean","required":true},"generatedAt":{"dataType":"string","required":true},"summary":{"ref":"QueueSummaryDto","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LlmSuggestOverlayDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"options":{"dataType":"array","array":{"dataType":"refAlias","ref":"CategoryOptionDto"},"required":true},"payeeSuggestion":{"dataType":"union","subSchemas":[{"ref":"PayeeSuggestionDto"},{"dataType":"enum","enums":[null]}],"required":true},"notes":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"confidence":{"dataType":"double","required":true},"suggestedCategoryId":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"suggestedCategoryGroup":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"suggestedCategory":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"model":{"dataType":"string","required":true},"transactionId":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LlmSuggestRequestDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"forceRefresh":{"dataType":"boolean"},"transactionId":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "AmazonMatchKindDto": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["payment"]},{"dataType":"enum","enums":["batched-orders"]},{"dataType":"enum","enums":["partial-order"]},{"dataType":"enum","enums":["unmatched"]}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "AmazonMatchedPaymentDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"isRefund":{"dataType":"boolean","required":true},"vendor":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"cardLast4":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"currency":{"dataType":"string","required":true},"amount":{"dataType":"double","required":true},"paymentDate":{"dataType":"string","required":true},"id":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "AmazonMatchedOrderDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"promotion":{"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}],"required":true},"shipping":{"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}],"required":true},"tax":{"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}],"required":true},"total":{"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}],"required":true},"orderDate":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"orderId":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "AmazonSplitItemDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"categoryGroup":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"categoryName":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"categoryId":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"amount":{"dataType":"double","required":true},"quantity":{"dataType":"double","required":true},"asin":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"title":{"dataType":"string","required":true},"orderId":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "AmazonSplitLineDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"memo":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"categoryGroup":{"dataType":"string","required":true},"categoryName":{"dataType":"string","required":true},"categoryId":{"dataType":"string","required":true},"amount":{"dataType":"double","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "AmazonSplitOverlayDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"notes":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"rationale":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"collapsed":{"dataType":"boolean","required":true},"lines":{"dataType":"array","array":{"dataType":"refAlias","ref":"AmazonSplitLineDto"},"required":true},"items":{"dataType":"array","array":{"dataType":"refAlias","ref":"AmazonSplitItemDto"},"required":true},"orderIds":{"dataType":"array","array":{"dataType":"string"},"required":true},"orders":{"dataType":"array","array":{"dataType":"refAlias","ref":"AmazonMatchedOrderDto"},"required":true},"payment":{"dataType":"union","subSchemas":[{"ref":"AmazonMatchedPaymentDto"},{"dataType":"enum","enums":[null]}],"required":true},"match":{"ref":"AmazonMatchKindDto","required":true},"dataStatus":{"dataType":"union","subSchemas":[{"dataType":"enum","enums":["ready"]},{"dataType":"enum","enums":["not-synced"]}],"required":true},"transactionId":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "AmazonSuggestRequestDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"transactionId":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CategorizationPredictDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"items":{"dataType":"array","array":{"dataType":"refAlias","ref":"CategorizationQueueItemDto"},"required":true},"generatedAt":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CategorizationPredictRequestDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"transactionIds":{"dataType":"array","array":{"dataType":"string"},"required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ClassificationDecisionsResponseDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"pendingCount":{"dataType":"double","required":true},"accepted":{"dataType":"double","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ClassificationDecisionKind": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["category"]},{"dataType":"enum","enums":["split"]},{"dataType":"enum","enums":["annotate"]}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ClassificationDecisionLineDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"memo":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},"categoryId":{"dataType":"string","required":true},"amount":{"dataType":"double","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ClassificationDecisionDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"flagColor":{"dataType":"union","subSchemas":[{"ref":"YnabFlagColor"},{"dataType":"enum","enums":[null]}]},"memo":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},"lines":{"dataType":"array","array":{"dataType":"refAlias","ref":"ClassificationDecisionLineDto"}},"payeeName":{"dataType":"string"},"categoryId":{"dataType":"string"},"kind":{"ref":"ClassificationDecisionKind","required":true},"transactionId":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ClassificationDecisionsRequestDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"decisions":{"dataType":"array","array":{"dataType":"refAlias","ref":"ClassificationDecisionDto"},"required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "OutboundSyncStatusDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"lastError":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"oldestPendingAt":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"syncedUnconfirmedCount":{"dataType":"double","required":true},"failedCount":{"dataType":"double","required":true},"syncingCount":{"dataType":"double","required":true},"pendingCount":{"dataType":"double","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "OutboundSyncFlushDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"skipReason":{"dataType":"string"},"skipped":{"dataType":"boolean","required":true},"failed":{"dataType":"double","required":true},"synced":{"dataType":"double","required":true},"attempted":{"dataType":"double","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "YnabFlagDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"name":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"color":{"ref":"YnabFlagColor","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "YnabFlagsDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"flags":{"dataType":"array","array":{"dataType":"refAlias","ref":"YnabFlagDto"},"required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CategoryDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"note":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"hidden":{"dataType":"boolean","required":true},"name":{"dataType":"string","required":true},"id":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CategoryGroupDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"categories":{"dataType":"array","array":{"dataType":"refAlias","ref":"CategoryDto"},"required":true},"hidden":{"dataType":"boolean","required":true},"name":{"dataType":"string","required":true},"id":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CategoriesDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"groups":{"dataType":"array","array":{"dataType":"refAlias","ref":"CategoryGroupDto"},"required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "AuthUserDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"username":{"dataType":"string","required":true},"id":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoginResponseDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"expiresAt":{"dataType":"string","required":true},"user":{"ref":"AuthUserDto","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoginRequestDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"password":{"dataType":"string","required":true},"username":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LogoutResponseDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"ok":{"dataType":"boolean","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ChangePasswordResponseDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"revokedSessions":{"dataType":"double","required":true},"ok":{"dataType":"boolean","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ChangePasswordRequestDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"newPassword":{"dataType":"string","required":true},"currentPassword":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "AmazonOrdersDateRangeDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"end":{"dataType":"string","required":true},"start":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "AmazonOrdersStatusDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"items":{"dataType":"double","required":true},"orders":{"dataType":"double","required":true},"payments":{"dataType":"double","required":true},"coveredRanges":{"dataType":"array","array":{"dataType":"refAlias","ref":"AmazonOrdersDateRangeDto"},"required":true},"lastAuthenticated":{"dataType":"boolean","required":true},"lastAuthCheck":{"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},"mcpConfigured":{"dataType":"boolean","required":true},"region":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "AmazonOrdersSyncDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"coveredRanges":{"dataType":"array","array":{"dataType":"refAlias","ref":"AmazonOrdersDateRangeDto"},"required":true},"items":{"dataType":"double","required":true},"orders":{"dataType":"double","required":true},"payments":{"dataType":"double","required":true},"fetchedOrderIds":{"dataType":"array","array":{"dataType":"string"},"required":true},"scrapedPaymentGaps":{"dataType":"array","array":{"dataType":"refAlias","ref":"AmazonOrdersDateRangeDto"},"required":true},"to":{"dataType":"string","required":true},"from":{"dataType":"string","required":true},"region":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "AmazonOrdersSyncRequestDto": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"region":{"dataType":"string"},"to":{"dataType":"string","required":true},"from":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
};
const templateService = new ExpressTemplateService(models, {"noImplicitAdditionalProperties":"throw-on-extras","bodyCoercion":true});

// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa




export function RegisterRoutes(app: Router) {

    // ###########################################################################################################
    //  NOTE: If you do not see routes for all of your controllers in this file, then you might not have informed tsoa of where to look
    //      Please look into the "controllerPathGlobs" config option described in the readme: https://github.com/lukeautry/tsoa
    // ###########################################################################################################


    
        const argsTravelWindowsController_listTravelWindows: Record<string, TsoaRoute.ParameterSchema> = {
        };
        app.get('/api/travel-windows',
            ...(fetchMiddlewares<RequestHandler>(TravelWindowsController)),
            ...(fetchMiddlewares<RequestHandler>(TravelWindowsController.prototype.listTravelWindows)),

            async function TravelWindowsController_listTravelWindows(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsTravelWindowsController_listTravelWindows, request, response });

                const controller = new TravelWindowsController();

              await templateService.apiHandler({
                methodName: 'listTravelWindows',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsTravelWindowsController_createTravelWindow: Record<string, TsoaRoute.ParameterSchema> = {
                body: {"in":"body","name":"body","required":true,"ref":"TravelWindowWriteDto"},
        };
        app.post('/api/travel-windows',
            ...(fetchMiddlewares<RequestHandler>(TravelWindowsController)),
            ...(fetchMiddlewares<RequestHandler>(TravelWindowsController.prototype.createTravelWindow)),

            async function TravelWindowsController_createTravelWindow(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsTravelWindowsController_createTravelWindow, request, response });

                const controller = new TravelWindowsController();

              await templateService.apiHandler({
                methodName: 'createTravelWindow',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: 201,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsTravelWindowsController_updateTravelWindow: Record<string, TsoaRoute.ParameterSchema> = {
                id: {"in":"path","name":"id","required":true,"dataType":"string"},
                body: {"in":"body","name":"body","required":true,"ref":"TravelWindowWriteDto"},
        };
        app.put('/api/travel-windows/:id',
            ...(fetchMiddlewares<RequestHandler>(TravelWindowsController)),
            ...(fetchMiddlewares<RequestHandler>(TravelWindowsController.prototype.updateTravelWindow)),

            async function TravelWindowsController_updateTravelWindow(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsTravelWindowsController_updateTravelWindow, request, response });

                const controller = new TravelWindowsController();

              await templateService.apiHandler({
                methodName: 'updateTravelWindow',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsTravelWindowsController_deleteTravelWindow: Record<string, TsoaRoute.ParameterSchema> = {
                id: {"in":"path","name":"id","required":true,"dataType":"string"},
        };
        app.delete('/api/travel-windows/:id',
            ...(fetchMiddlewares<RequestHandler>(TravelWindowsController)),
            ...(fetchMiddlewares<RequestHandler>(TravelWindowsController.prototype.deleteTravelWindow)),

            async function TravelWindowsController_deleteTravelWindow(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsTravelWindowsController_deleteTravelWindow, request, response });

                const controller = new TravelWindowsController();

              await templateService.apiHandler({
                methodName: 'deleteTravelWindow',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsTravelBiasController_getTravelBias: Record<string, TsoaRoute.ParameterSchema> = {
        };
        app.get('/api/travel-bias',
            ...(fetchMiddlewares<RequestHandler>(TravelBiasController)),
            ...(fetchMiddlewares<RequestHandler>(TravelBiasController.prototype.getTravelBias)),

            async function TravelBiasController_getTravelBias(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsTravelBiasController_getTravelBias, request, response });

                const controller = new TravelBiasController();

              await templateService.apiHandler({
                methodName: 'getTravelBias',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsTravelBiasController_patchTravelBias: Record<string, TsoaRoute.ParameterSchema> = {
                body: {"in":"body","name":"body","required":true,"ref":"TravelBiasDto"},
        };
        app.patch('/api/travel-bias',
            ...(fetchMiddlewares<RequestHandler>(TravelBiasController)),
            ...(fetchMiddlewares<RequestHandler>(TravelBiasController.prototype.patchTravelBias)),

            async function TravelBiasController_patchTravelBias(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsTravelBiasController_patchTravelBias, request, response });

                const controller = new TravelBiasController();

              await templateService.apiHandler({
                methodName: 'patchTravelBias',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsAccountsController_listAccounts: Record<string, TsoaRoute.ParameterSchema> = {
        };
        app.get('/api/accounts',
            ...(fetchMiddlewares<RequestHandler>(AccountsController)),
            ...(fetchMiddlewares<RequestHandler>(AccountsController.prototype.listAccounts)),

            async function AccountsController_listAccounts(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsAccountsController_listAccounts, request, response });

                const controller = new AccountsController();

              await templateService.apiHandler({
                methodName: 'listAccounts',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsSpendChartController_getSpendChart: Record<string, TsoaRoute.ParameterSchema> = {
                start: {"in":"query","name":"start","required":true,"dataType":"string"},
                end: {"in":"query","name":"end","required":true,"dataType":"string"},
        };
        app.get('/api/spend-chart',
            ...(fetchMiddlewares<RequestHandler>(SpendChartController)),
            ...(fetchMiddlewares<RequestHandler>(SpendChartController.prototype.getSpendChart)),

            async function SpendChartController_getSpendChart(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsSpendChartController_getSpendChart, request, response });

                const controller = new SpendChartController();

              await templateService.apiHandler({
                methodName: 'getSpendChart',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsSpendChartController_putCategorySmoothing: Record<string, TsoaRoute.ParameterSchema> = {
                categoryId: {"in":"path","name":"categoryId","required":true,"dataType":"string"},
                body: {"in":"body","name":"body","required":true,"ref":"CategorySmoothingWriteDto"},
        };
        app.put('/api/spend-chart/smoothing/:categoryId',
            ...(fetchMiddlewares<RequestHandler>(SpendChartController)),
            ...(fetchMiddlewares<RequestHandler>(SpendChartController.prototype.putCategorySmoothing)),

            async function SpendChartController_putCategorySmoothing(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsSpendChartController_putCategorySmoothing, request, response });

                const controller = new SpendChartController();

              await templateService.apiHandler({
                methodName: 'putCategorySmoothing',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsReceiptsController_listReceipts: Record<string, TsoaRoute.ParameterSchema> = {
                cursor: {"in":"query","name":"cursor","dataType":"string"},
                limit: {"in":"query","name":"limit","dataType":"double"},
                q: {"in":"query","name":"q","dataType":"string"},
                reimbursable: {"in":"query","name":"reimbursable","dataType":"boolean"},
                bound: {"in":"query","name":"bound","ref":"ReceiptBoundFilter"},
                issue: {"in":"query","name":"issue","ref":"ReceiptIssueFilter"},
        };
        app.get('/api/receipts',
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController)),
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController.prototype.listReceipts)),

            async function ReceiptsController_listReceipts(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsReceiptsController_listReceipts, request, response });

                const controller = new ReceiptsController();

              await templateService.apiHandler({
                methodName: 'listReceipts',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsReceiptsController_createReceipt: Record<string, TsoaRoute.ParameterSchema> = {
                body: {"in":"body","name":"body","required":true,"ref":"CreateReceiptDto"},
        };
        app.post('/api/receipts',
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController)),
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController.prototype.createReceipt)),

            async function ReceiptsController_createReceipt(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsReceiptsController_createReceipt, request, response });

                const controller = new ReceiptsController();

              await templateService.apiHandler({
                methodName: 'createReceipt',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: 201,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsReceiptsController_lookupByTransaction: Record<string, TsoaRoute.ParameterSchema> = {
                transactionId: {"in":"query","name":"transactionId","required":true,"dataType":"string"},
        };
        app.get('/api/receipts/lookup-by-transaction',
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController)),
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController.prototype.lookupByTransaction)),

            async function ReceiptsController_lookupByTransaction(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsReceiptsController_lookupByTransaction, request, response });

                const controller = new ReceiptsController();

              await templateService.apiHandler({
                methodName: 'lookupByTransaction',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsReceiptsController_lookupByReceipt: Record<string, TsoaRoute.ParameterSchema> = {
                receiptId: {"in":"query","name":"receiptId","required":true,"dataType":"string"},
                extraDays: {"in":"query","name":"extraDays","dataType":"double"},
        };
        app.get('/api/receipts/lookup-by-receipt',
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController)),
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController.prototype.lookupByReceipt)),

            async function ReceiptsController_lookupByReceipt(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsReceiptsController_lookupByReceipt, request, response });

                const controller = new ReceiptsController();

              await templateService.apiHandler({
                methodName: 'lookupByReceipt',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsReceiptsController_matchPreview: Record<string, TsoaRoute.ParameterSchema> = {
                body: {"in":"body","name":"body","required":true,"ref":"MatchPreviewDto"},
        };
        app.post('/api/receipts/match-preview',
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController)),
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController.prototype.matchPreview)),

            async function ReceiptsController_matchPreview(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsReceiptsController_matchPreview, request, response });

                const controller = new ReceiptsController();

              await templateService.apiHandler({
                methodName: 'matchPreview',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsReceiptsController_extractPreview: Record<string, TsoaRoute.ParameterSchema> = {
                body: {"in":"body","name":"body","required":true,"ref":"ExtractPreviewDto"},
        };
        app.post('/api/receipts/extract-preview',
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController)),
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController.prototype.extractPreview)),

            async function ReceiptsController_extractPreview(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsReceiptsController_extractPreview, request, response });

                const controller = new ReceiptsController();

              await templateService.apiHandler({
                methodName: 'extractPreview',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsReceiptsController_getReceiptImage: Record<string, TsoaRoute.ParameterSchema> = {
                id: {"in":"path","name":"id","required":true,"dataType":"string"},
                request: {"in":"request","name":"request","required":true,"dataType":"object"},
                variant: {"default":"original","in":"query","name":"variant","dataType":"union","subSchemas":[{"dataType":"enum","enums":["original"]},{"dataType":"enum","enums":["processed"]},{"dataType":"enum","enums":["thumb"]}]},
                frame: {"default":0,"in":"query","name":"frame","dataType":"double"},
        };
        app.get('/api/receipts/:id/image',
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController)),
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController.prototype.getReceiptImage)),

            async function ReceiptsController_getReceiptImage(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsReceiptsController_getReceiptImage, request, response });

                const controller = new ReceiptsController();

              await templateService.apiHandler({
                methodName: 'getReceiptImage',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsReceiptsController_getReceipt: Record<string, TsoaRoute.ParameterSchema> = {
                id: {"in":"path","name":"id","required":true,"dataType":"string"},
        };
        app.get('/api/receipts/:id',
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController)),
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController.prototype.getReceipt)),

            async function ReceiptsController_getReceipt(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsReceiptsController_getReceipt, request, response });

                const controller = new ReceiptsController();

              await templateService.apiHandler({
                methodName: 'getReceipt',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsReceiptsController_patchReceipt: Record<string, TsoaRoute.ParameterSchema> = {
                id: {"in":"path","name":"id","required":true,"dataType":"string"},
                body: {"in":"body","name":"body","required":true,"ref":"PatchReceiptDto"},
        };
        app.patch('/api/receipts/:id',
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController)),
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController.prototype.patchReceipt)),

            async function ReceiptsController_patchReceipt(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsReceiptsController_patchReceipt, request, response });

                const controller = new ReceiptsController();

              await templateService.apiHandler({
                methodName: 'patchReceipt',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsReceiptsController_retryReceiptExtract: Record<string, TsoaRoute.ParameterSchema> = {
                id: {"in":"path","name":"id","required":true,"dataType":"string"},
        };
        app.post('/api/receipts/:id/retry-extract',
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController)),
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController.prototype.retryReceiptExtract)),

            async function ReceiptsController_retryReceiptExtract(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsReceiptsController_retryReceiptExtract, request, response });

                const controller = new ReceiptsController();

              await templateService.apiHandler({
                methodName: 'retryReceiptExtract',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsReceiptsController_bindReceipt: Record<string, TsoaRoute.ParameterSchema> = {
                id: {"in":"path","name":"id","required":true,"dataType":"string"},
                body: {"in":"body","name":"body","required":true,"ref":"BindReceiptDto"},
        };
        app.post('/api/receipts/:id/bind',
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController)),
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController.prototype.bindReceipt)),

            async function ReceiptsController_bindReceipt(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsReceiptsController_bindReceipt, request, response });

                const controller = new ReceiptsController();

              await templateService.apiHandler({
                methodName: 'bindReceipt',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsReceiptsController_autoBindReceipt: Record<string, TsoaRoute.ParameterSchema> = {
                id: {"in":"path","name":"id","required":true,"dataType":"string"},
        };
        app.post('/api/receipts/:id/auto-bind',
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController)),
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController.prototype.autoBindReceipt)),

            async function ReceiptsController_autoBindReceipt(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsReceiptsController_autoBindReceipt, request, response });

                const controller = new ReceiptsController();

              await templateService.apiHandler({
                methodName: 'autoBindReceipt',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsReceiptsController_detachReceipt: Record<string, TsoaRoute.ParameterSchema> = {
                id: {"in":"path","name":"id","required":true,"dataType":"string"},
        };
        app.delete('/api/receipts/:id/bind',
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController)),
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController.prototype.detachReceipt)),

            async function ReceiptsController_detachReceipt(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsReceiptsController_detachReceipt, request, response });

                const controller = new ReceiptsController();

              await templateService.apiHandler({
                methodName: 'detachReceipt',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsReceiptsController_deleteReceipt: Record<string, TsoaRoute.ParameterSchema> = {
                id: {"in":"path","name":"id","required":true,"dataType":"string"},
        };
        app.delete('/api/receipts/:id',
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController)),
            ...(fetchMiddlewares<RequestHandler>(ReceiptsController.prototype.deleteReceipt)),

            async function ReceiptsController_deleteReceipt(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsReceiptsController_deleteReceipt, request, response });

                const controller = new ReceiptsController();

              await templateService.apiHandler({
                methodName: 'deleteReceipt',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsPeriodicSeriesController_listPeriodicSeries: Record<string, TsoaRoute.ParameterSchema> = {
        };
        app.get('/api/periodic-series',
            ...(fetchMiddlewares<RequestHandler>(PeriodicSeriesController)),
            ...(fetchMiddlewares<RequestHandler>(PeriodicSeriesController.prototype.listPeriodicSeries)),

            async function PeriodicSeriesController_listPeriodicSeries(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsPeriodicSeriesController_listPeriodicSeries, request, response });

                const controller = new PeriodicSeriesController();

              await templateService.apiHandler({
                methodName: 'listPeriodicSeries',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsOperatingModeController_getOperatingMode: Record<string, TsoaRoute.ParameterSchema> = {
        };
        app.get('/api/operating-mode',
            ...(fetchMiddlewares<RequestHandler>(OperatingModeController)),
            ...(fetchMiddlewares<RequestHandler>(OperatingModeController.prototype.getOperatingMode)),

            async function OperatingModeController_getOperatingMode(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsOperatingModeController_getOperatingMode, request, response });

                const controller = new OperatingModeController();

              await templateService.apiHandler({
                methodName: 'getOperatingMode',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsOperatingModeController_patchOperatingMode: Record<string, TsoaRoute.ParameterSchema> = {
                body: {"in":"body","name":"body","required":true,"ref":"OperatingModeDto"},
        };
        app.patch('/api/operating-mode',
            ...(fetchMiddlewares<RequestHandler>(OperatingModeController)),
            ...(fetchMiddlewares<RequestHandler>(OperatingModeController.prototype.patchOperatingMode)),

            async function OperatingModeController_patchOperatingMode(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsOperatingModeController_patchOperatingMode, request, response });

                const controller = new OperatingModeController();

              await templateService.apiHandler({
                methodName: 'patchOperatingMode',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsHealthController_getHealth: Record<string, TsoaRoute.ParameterSchema> = {
        };
        app.get('/api/health',
            ...(fetchMiddlewares<RequestHandler>(HealthController)),
            ...(fetchMiddlewares<RequestHandler>(HealthController.prototype.getHealth)),

            async function HealthController_getHealth(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsHealthController_getHealth, request, response });

                const controller = new HealthController();

              await templateService.apiHandler({
                methodName: 'getHealth',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsCategorizationController_getCategorizationQueue: Record<string, TsoaRoute.ParameterSchema> = {
                tier: {"in":"query","name":"tier","dataType":"string"},
                accountId: {"in":"query","name":"accountId","dataType":"string"},
                q: {"in":"query","name":"q","dataType":"string"},
                refresh: {"in":"query","name":"refresh","dataType":"boolean"},
                expand: {"in":"query","name":"expand","dataType":"boolean"},
                around: {"in":"query","name":"around","dataType":"string"},
                olderThan: {"in":"query","name":"olderThan","dataType":"string"},
                newerThan: {"in":"query","name":"newerThan","dataType":"string"},
        };
        app.get('/api/categorization/queue',
            ...(fetchMiddlewares<RequestHandler>(CategorizationController)),
            ...(fetchMiddlewares<RequestHandler>(CategorizationController.prototype.getCategorizationQueue)),

            async function CategorizationController_getCategorizationQueue(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsCategorizationController_getCategorizationQueue, request, response });

                const controller = new CategorizationController();

              await templateService.apiHandler({
                methodName: 'getCategorizationQueue',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsCategorizationController_postLlmSuggest: Record<string, TsoaRoute.ParameterSchema> = {
                body: {"in":"body","name":"body","required":true,"ref":"LlmSuggestRequestDto"},
                request: {"in":"request","name":"request","required":true,"dataType":"object"},
        };
        app.post('/api/categorization/llm-suggest',
            ...(fetchMiddlewares<RequestHandler>(CategorizationController)),
            ...(fetchMiddlewares<RequestHandler>(CategorizationController.prototype.postLlmSuggest)),

            async function CategorizationController_postLlmSuggest(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsCategorizationController_postLlmSuggest, request, response });

                const controller = new CategorizationController();

              await templateService.apiHandler({
                methodName: 'postLlmSuggest',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsCategorizationController_postAmazonSuggest: Record<string, TsoaRoute.ParameterSchema> = {
                body: {"in":"body","name":"body","required":true,"ref":"AmazonSuggestRequestDto"},
                request: {"in":"request","name":"request","required":true,"dataType":"object"},
        };
        app.post('/api/categorization/amazon-suggest',
            ...(fetchMiddlewares<RequestHandler>(CategorizationController)),
            ...(fetchMiddlewares<RequestHandler>(CategorizationController.prototype.postAmazonSuggest)),

            async function CategorizationController_postAmazonSuggest(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsCategorizationController_postAmazonSuggest, request, response });

                const controller = new CategorizationController();

              await templateService.apiHandler({
                methodName: 'postAmazonSuggest',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsCategorizationController_postPredict: Record<string, TsoaRoute.ParameterSchema> = {
                body: {"in":"body","name":"body","required":true,"ref":"CategorizationPredictRequestDto"},
        };
        app.post('/api/categorization/predict',
            ...(fetchMiddlewares<RequestHandler>(CategorizationController)),
            ...(fetchMiddlewares<RequestHandler>(CategorizationController.prototype.postPredict)),

            async function CategorizationController_postPredict(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsCategorizationController_postPredict, request, response });

                const controller = new CategorizationController();

              await templateService.apiHandler({
                methodName: 'postPredict',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsCategorizationController_postClassificationDecisions: Record<string, TsoaRoute.ParameterSchema> = {
                body: {"in":"body","name":"body","required":true,"ref":"ClassificationDecisionsRequestDto"},
        };
        app.post('/api/categorization/decisions',
            ...(fetchMiddlewares<RequestHandler>(CategorizationController)),
            ...(fetchMiddlewares<RequestHandler>(CategorizationController.prototype.postClassificationDecisions)),

            async function CategorizationController_postClassificationDecisions(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsCategorizationController_postClassificationDecisions, request, response });

                const controller = new CategorizationController();

              await templateService.apiHandler({
                methodName: 'postClassificationDecisions',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsCategorizationController_deleteClassificationDecision: Record<string, TsoaRoute.ParameterSchema> = {
                transactionId: {"in":"path","name":"transactionId","required":true,"dataType":"string"},
        };
        app.delete('/api/categorization/decisions/:transactionId',
            ...(fetchMiddlewares<RequestHandler>(CategorizationController)),
            ...(fetchMiddlewares<RequestHandler>(CategorizationController.prototype.deleteClassificationDecision)),

            async function CategorizationController_deleteClassificationDecision(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsCategorizationController_deleteClassificationDecision, request, response });

                const controller = new CategorizationController();

              await templateService.apiHandler({
                methodName: 'deleteClassificationDecision',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: 204,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsCategorizationController_getOutboundSync: Record<string, TsoaRoute.ParameterSchema> = {
        };
        app.get('/api/categorization/outbound-sync',
            ...(fetchMiddlewares<RequestHandler>(CategorizationController)),
            ...(fetchMiddlewares<RequestHandler>(CategorizationController.prototype.getOutboundSync)),

            async function CategorizationController_getOutboundSync(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsCategorizationController_getOutboundSync, request, response });

                const controller = new CategorizationController();

              await templateService.apiHandler({
                methodName: 'getOutboundSync',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsCategorizationController_postOutboundSyncFlush: Record<string, TsoaRoute.ParameterSchema> = {
        };
        app.post('/api/categorization/outbound-sync/flush',
            ...(fetchMiddlewares<RequestHandler>(CategorizationController)),
            ...(fetchMiddlewares<RequestHandler>(CategorizationController.prototype.postOutboundSyncFlush)),

            async function CategorizationController_postOutboundSyncFlush(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsCategorizationController_postOutboundSyncFlush, request, response });

                const controller = new CategorizationController();

              await templateService.apiHandler({
                methodName: 'postOutboundSyncFlush',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsCategorizationController_getYnabFlags: Record<string, TsoaRoute.ParameterSchema> = {
        };
        app.get('/api/categorization/ynab-flags',
            ...(fetchMiddlewares<RequestHandler>(CategorizationController)),
            ...(fetchMiddlewares<RequestHandler>(CategorizationController.prototype.getYnabFlags)),

            async function CategorizationController_getYnabFlags(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsCategorizationController_getYnabFlags, request, response });

                const controller = new CategorizationController();

              await templateService.apiHandler({
                methodName: 'getYnabFlags',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsCategoriesController_getCategories: Record<string, TsoaRoute.ParameterSchema> = {
        };
        app.get('/api/categories',
            ...(fetchMiddlewares<RequestHandler>(CategoriesController)),
            ...(fetchMiddlewares<RequestHandler>(CategoriesController.prototype.getCategories)),

            async function CategoriesController_getCategories(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsCategoriesController_getCategories, request, response });

                const controller = new CategoriesController();

              await templateService.apiHandler({
                methodName: 'getCategories',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsAuthController_postLogin: Record<string, TsoaRoute.ParameterSchema> = {
                body: {"in":"body","name":"body","required":true,"ref":"LoginRequestDto"},
                request: {"in":"request","name":"request","required":true,"dataType":"object"},
        };
        app.post('/api/auth/login',
            ...(fetchMiddlewares<RequestHandler>(AuthController)),
            ...(fetchMiddlewares<RequestHandler>(AuthController.prototype.postLogin)),

            async function AuthController_postLogin(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsAuthController_postLogin, request, response });

                const controller = new AuthController();

              await templateService.apiHandler({
                methodName: 'postLogin',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsAuthController_postLogout: Record<string, TsoaRoute.ParameterSchema> = {
                request: {"in":"request","name":"request","required":true,"dataType":"object"},
        };
        app.post('/api/auth/logout',
            ...(fetchMiddlewares<RequestHandler>(AuthController)),
            ...(fetchMiddlewares<RequestHandler>(AuthController.prototype.postLogout)),

            async function AuthController_postLogout(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsAuthController_postLogout, request, response });

                const controller = new AuthController();

              await templateService.apiHandler({
                methodName: 'postLogout',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsAuthController_getMe: Record<string, TsoaRoute.ParameterSchema> = {
        };
        app.get('/api/auth/me',
            ...(fetchMiddlewares<RequestHandler>(AuthController)),
            ...(fetchMiddlewares<RequestHandler>(AuthController.prototype.getMe)),

            async function AuthController_getMe(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsAuthController_getMe, request, response });

                const controller = new AuthController();

              await templateService.apiHandler({
                methodName: 'getMe',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsAuthController_patchPassword: Record<string, TsoaRoute.ParameterSchema> = {
                body: {"in":"body","name":"body","required":true,"ref":"ChangePasswordRequestDto"},
        };
        app.patch('/api/auth/password',
            ...(fetchMiddlewares<RequestHandler>(AuthController)),
            ...(fetchMiddlewares<RequestHandler>(AuthController.prototype.patchPassword)),

            async function AuthController_patchPassword(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsAuthController_patchPassword, request, response });

                const controller = new AuthController();

              await templateService.apiHandler({
                methodName: 'patchPassword',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsAmazonOrdersController_getAmazonOrdersStatus: Record<string, TsoaRoute.ParameterSchema> = {
        };
        app.get('/api/amazon-orders/status',
            ...(fetchMiddlewares<RequestHandler>(AmazonOrdersController)),
            ...(fetchMiddlewares<RequestHandler>(AmazonOrdersController.prototype.getAmazonOrdersStatus)),

            async function AmazonOrdersController_getAmazonOrdersStatus(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsAmazonOrdersController_getAmazonOrdersStatus, request, response });

                const controller = new AmazonOrdersController();

              await templateService.apiHandler({
                methodName: 'getAmazonOrdersStatus',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        const argsAmazonOrdersController_postAmazonOrdersSync: Record<string, TsoaRoute.ParameterSchema> = {
                body: {"in":"body","name":"body","required":true,"ref":"AmazonOrdersSyncRequestDto"},
        };
        app.post('/api/amazon-orders/sync',
            ...(fetchMiddlewares<RequestHandler>(AmazonOrdersController)),
            ...(fetchMiddlewares<RequestHandler>(AmazonOrdersController.prototype.postAmazonOrdersSync)),

            async function AmazonOrdersController_postAmazonOrdersSync(request: ExRequest, response: ExResponse, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = templateService.getValidatedArgs({ args: argsAmazonOrdersController_postAmazonOrdersSync, request, response });

                const controller = new AmazonOrdersController();

              await templateService.apiHandler({
                methodName: 'postAmazonOrdersSync',
                controller,
                response,
                next,
                validatedArgs,
                successStatus: undefined,
              });
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa


    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
}

// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
