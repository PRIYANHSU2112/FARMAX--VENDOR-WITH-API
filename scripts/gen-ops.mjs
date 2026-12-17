// Builds src/api/ops.ts from the API List CSV (rows #1–204: vendor portal + common).
// Run: npm run gen:ops   (or: node scripts/gen-ops.mjs)
import { writeFileSync } from 'node:fs';

import { API_CSV, readCsv } from './csv.mjs';

const OUT = new URL('../src/api/ops.ts', import.meta.url);

const ADS = '/v1/vendor/ads';

/**
 * Backend endpoints a VENDOR user calls, as the gateway serves them (D-79, checked in backend code
 * on 2026-12-15). A row without an entry is documented but not built.
 */
const LIVE = {
  1: ['POST', '/v1/auth/auth/vendor/session'], // VENDOR cookie session (D-79): refresh token in an HttpOnly cookie
  2: ['POST', '/v1/auth/auth/password/change'], // clears mustChangePassword; invited users use AUX invitations/accept
  3: ['POST', '/v1/auth/auth/password/forgot'],
  4: ['POST', '/v1/auth/auth/password/reset'],
  5: ['POST', '/v1/auth/me/mfa/totp/enroll'], // TOTP; finish with AUX confirm
  6: ['POST', '/v1/auth/auth/mfa/sms/send'], // vendor users with a phone (D-79)
  7: ['POST', '/v1/auth/auth/vendor/session/mfa'],
  8: ['POST', '/v1/auth/auth/vendor/session/refresh'], // cookie only, no body
  9: ['DELETE', '/v1/auth/auth/vendor/session'],
  10: ['GET', '/v1/auth/me'],
  11: ['GET', '/v1/notifications'],
  12: ['POST', '/v1/notifications/{id}/read'], // documented as PATCH
  14: ['POST', '/v1/upload'], // direct upload instead of a presigned URL
  16: ['GET', '/v1/vendor/inventory/nodes'], // warehouse-service D-79 P7: active / limited nodes
  // Home, search, demand, reports (vendor-service D-79 P10).
  15: ['GET', '/v1/vendor/search'], // own records only, ≤ 5 per owner
  36: ['GET', '/v1/vendor/dashboard'], // sections null + `unavailable` when not permitted / not answering
  91: ['GET', '/v1/vendor/demand/skus'],
  92: ['GET', '/v1/vendor/demand/skus/{sku}/forecast'], // INSUFFICIENT_DATA under 52 weeks
  93: ['GET', '/v1/vendor/demand/skus/{sku}/territory-offtake'], // cells under 25 farms null
  94: ['GET', '/v1/vendor/demand/skus/{sku}/seasonal-index'],
  95: ['GET', '/v1/vendor/demand/replenishment-suggestions'],
  96: ['POST', '/v1/vendor/demand/replenishment-suggestions/{id}/accept'], // DRAFT quotation; needs purchasing too
  97: ['POST', '/v1/vendor/demand/replenishment-suggestions/{id}/reject'],
  101: ['GET', '/v1/vendor/reports'],
  102: ['POST', '/v1/vendor/reports/{reportKey}/export'],
  103: ['GET', '/v1/vendor/reports/exports/{jobId}'], // file via AUX download (authenticated stream)
  104: ['GET', '/v1/vendor/reports/schedules'],
  105: ['POST', '/v1/vendor/reports/schedules'],
  106: ['PATCH', '/v1/vendor/reports/schedules/{id}'],
  107: ['DELETE', '/v1/vendor/reports/schedules/{id}'],
  // Onboarding (vendor-service D-79 P3): applicant session in X-Application-Token (memory only).
  17: ['GET', '/v1/vendor/master/product-categories'], // flat list (code = category id, parent)
  18: ['GET', '/v1/vendor/master/document-types'],
  19: ['GET', '/v1/vendor/master/territories'], // flat list: territories (parent null, code = farm territory code) and their mandals
  20: ['GET', '/v1/vendor/master/reason-codes'], // ?type=LEAD_DISPUTE | CORRECTION | DAMAGE …
  21: ['POST', '/v1/vendor-applications'],
  22: ['PATCH', '/v1/vendor-applications/{id}'],
  23: ['GET', '/v1/vendor-applications/{id}'],
  24: ['POST', '/v1/vendor-applications/{id}/resume-link'],
  25: ['GET', '/v1/vendor-applications/check-gstin'],
  26: ['POST', '/v1/vendor-applications/{id}/aadhaar/otp'], // mobile OTP (manual fallback): name + Aadhaar last 4 only
  27: ['POST', '/v1/vendor-applications/{id}/aadhaar/verify'],
  28: ['POST', '/v1/vendor-applications/{id}/documents'], // JSON with the receipt of a vendor_kyc upload
  29: ['DELETE', '/v1/vendor-applications/{id}/documents/{docId}'],
  30: ['POST', '/v1/vendor-applications/{id}/certifications'],
  31: ['POST', '/v1/vendor-applications/{id}/submit'],
  32: ['GET', '/v1/vendor-applications/track'], // the session names the application
  33: ['POST', '/v1/vendor-applications/{id}/documents/{docId}/reupload'],
  34: ['POST', '/v1/vendor-applications/{id}/reapply'],
  35: ['POST', '/v1/vendor/onboarding/acknowledge'],
  // Agreements (vendor-service D-79 P4): OTP-confirmed acceptance, not Aadhaar e-sign (manual fallback).
  37: ['GET', '/v1/vendor/agreements'],
  38: ['GET', '/v1/vendor/agreements/{id}'],
  39: ['POST', '/v1/vendor/agreements/{id}/esign/initiate'],
  40: ['POST', '/v1/vendor/agreements/{id}/esign/complete'],
  41: ['GET', '/v1/vendor/agreements/{id}/download'],
  // Product information + catalogue check (vendor-service D-79 P5; product facts read from product-service).
  42: ['GET', '/v1/vendor/product-info/template'], // ?file=template (CSV) | listing-guide (PDF)
  43: ['POST', '/v1/vendor/product-info/uploads'], // JSON { fileName, content: base64 } (CSV / XLSX ≤ 2 MB)
  44: ['GET', '/v1/vendor/product-info/uploads'],
  45: ['GET', '/v1/vendor/product-info/uploads/{id}'],
  46: ['PATCH', '/v1/vendor/product-info/uploads/{id}/rows/{rowId}'],
  48: ['GET', '/v1/vendor/catalogue/items'],
  49: ['GET', '/v1/vendor/catalogue/items/{id}'],
  50: ['GET', '/v1/vendor/catalogue/items/{id}/storefront-preview'],
  51: ['POST', '/v1/vendor/catalogue/items/{id}/fields/{fieldKey}/verify'],
  52: ['POST', '/v1/vendor/catalogue/items/{id}/verify'],
  53: ['POST', '/v1/vendor/catalogue/items/{id}/corrections'], // evidence = receipt of a vendor_document upload
  54: ['GET', '/v1/vendor/catalogue/items/{id}/corrections'],
  55: ['GET', '/v1/vendor/catalogue/items/{id}/versions'],
  56: ['GET', '/v1/vendor/catalogue/items/{id}/versions/{v}/diff'],
  // Quotations & POs (vendor-service D-79 P6; the PO is the warehouse procurement request).
  57: ['GET', '/v1/vendor/rate-card'],
  58: ['GET', '/v1/vendor/quotations'],
  59: ['POST', '/v1/vendor/quotations'],
  60: ['GET', '/v1/vendor/quotations/{id}'],
  61: ['PATCH', '/v1/vendor/quotations/{id}'],
  62: ['POST', '/v1/vendor/quotations/{id}/submit'],
  63: ['GET', '/v1/vendor/purchase-orders'],
  64: ['GET', '/v1/vendor/purchase-orders/{id}'],
  65: ['POST', '/v1/vendor/purchase-orders/{id}/documents'], // file = receipt of a vendor_document upload
  66: ['GET', '/v1/vendor/purchase-orders/{id}/documents'],
  67: ['POST', '/v1/vendor/purchase-orders/{id}/dispatch'],
  68: ['GET', '/v1/vendor/purchase-orders/{id}/three-way-match'],
  // Consignments, inventory, expiry, damage (warehouse-service D-79 P7, own stock only).
  69: ['GET', '/v1/vendor/consignments/summary'],
  70: ['GET', '/v1/vendor/consignments'],
  71: ['GET', '/v1/vendor/consignments/{id}'],
  72: ['GET', '/v1/vendor/consignments/{id}/receipt'],
  73: ['GET', '/v1/vendor/inventory/summary'],
  74: ['GET', '/v1/vendor/inventory'],
  75: ['GET', '/v1/vendor/inventory/nodes/{nodeId}/zones/{zoneId}/bin-map'],
  76: ['GET', '/v1/vendor/inventory/bins/{binId}'],
  77: ['POST', '/v1/vendor/inventory/discrepancies'],
  78: ['GET', '/v1/vendor/inventory/export'], // file (xlsx / pdf), streamed
  87: ['GET', '/v1/vendor/expiry/summary'],
  88: ['GET', '/v1/vendor/expiry/batches'],
  89: ['GET', '/v1/vendor/expiry/six-month-unsold'],
  90: ['GET', '/v1/vendor/expiry/expired'],
  98: ['GET', '/v1/vendor/damage-incidents'],
  99: ['GET', '/v1/vendor/damage-incidents/{id}'],
  100: ['POST', '/v1/vendor/damage-incidents/{id}/election'],
  // Liquidation (vendor-service D-79 P8): every proposal is approved by FarmX by hand.
  164: ['GET', '/v1/vendor/liquidation/batches'],
  165: ['GET', '/v1/vendor/liquidation/ladder'],
  166: ['PUT', '/v1/vendor/liquidation/ladder'],
  167: ['GET', '/v1/vendor/liquidation/programmes'],
  168: ['GET', '/v1/vendor/liquidation/programmes/{id}'],
  169: ['POST', '/v1/vendor/liquidation/programmes/{id}/pause'],
  170: ['POST', '/v1/vendor/liquidation/programmes/{id}/resume'],
  171: ['POST', '/v1/vendor/liquidation/simulate'],
  172: ['POST', '/v1/vendor/liquidation/flash-sales'],
  173: ['GET', '/v1/vendor/liquidation/combos/suggestions'],
  174: ['POST', '/v1/vendor/liquidation/combos'],
  175: ['POST', '/v1/vendor/liquidation/bxgy'],
  176: ['POST', '/v1/vendor/liquidation/territory-events/pool-preview'],
  177: ['POST', '/v1/vendor/liquidation/territory-events'],
  178: ['GET', '/v1/vendor/liquidation/year-end-calendar'],
  179: ['POST', '/v1/vendor/liquidation/year-end-sales'],
  180: ['GET', '/v1/vendor/liquidation/day180-decisions'],
  181: ['GET', '/v1/vendor/liquidation/day180-decisions/{id}'],
  182: ['POST', '/v1/vendor/liquidation/day180-decisions/{id}'],
  183: ['GET', '/v1/vendor/liquidation/report'],
  // Settlements (vendor-service D-77 ledger), wired in D-79 P2.
  79: ['GET', '/v1/vendor/settlements/summary'],
  80: ['GET', '/v1/vendor/settlements/payout-runs'],
  81: ['GET', '/v1/vendor/settlements/payout-runs/{id}'],
  82: ['GET', '/v1/vendor/settlements/statement'],
  83: ['GET', '/v1/vendor/settlements/deductions'],
  84: ['POST', '/v1/vendor/settlements/invoices'], // JSON with the receipt of a vendor_document upload
  85: ['GET', '/v1/vendor/settlements/invoices'],
  86: ['GET', '/v1/vendor/settlements/documents/{id}'],
  // Scorecard, licences, team (vendor-service D-79 P4; team through auth).
  108: ['GET', '/v1/vendor/scorecard'],
  109: ['GET', '/v1/vendor/licences'],
  110: ['POST', '/v1/vendor/licences/{id}/renew'], // JSON with the receipt of a vendor_document upload
  111: ['GET', '/v1/vendor/licences/registry-checks'],
  112: ['GET', '/v1/vendor/users'],
  113: ['POST', '/v1/vendor/users'],
  114: ['PATCH', '/v1/vendor/users/{id}'],
  115: ['DELETE', '/v1/vendor/users/{id}'],
  116: ['GET', '/v1/vendor/roles/matrix'],
  // call-service D-79 P9: leads, rep availability, assisted orders, field app
  117: ['GET', '/v1/vendor/reps/availability'],
  118: ['PUT', '/v1/vendor/reps/{id}/availability'],
  119: ['POST', '/v1/vendor/reps/{id}/leave'],
  184: ['GET', '/v1/vendor/leads'],
  185: ['GET', '/v1/vendor/leads/{id}'],
  186: ['POST', '/v1/vendor/leads/{id}/acknowledge'],
  187: ['POST', '/v1/vendor/leads/{id}/assign'],
  188: ['POST', '/v1/vendor/leads/{id}/calls'], // manual call: the number is shown to the assigned rep only (audited)
  189: ['POST', '/v1/vendor/leads/{id}/whatsapp'], // wa.me link (logged)
  191: ['POST', '/v1/vendor/leads/{id}/disposition'],
  192: ['POST', '/v1/vendor/leads/{id}/assisted-orders'],
  193: ['POST', '/v1/vendor/assisted-orders/{id}/otp'],
  194: ['POST', '/v1/vendor/assisted-orders/{id}/confirm'],
  195: ['GET', '/v1/vendor/leads/funnel'],
  196: ['GET', '/v1/vendor/leads/export'], // file (csv / pdf), streamed
  197: ['PUT', '/v1/vendor/leads/digest'],
  198: ['POST', '/v1/vendor/leads/{id}/dispute'],
  199: ['GET', '/v1/vendor/leads/disputes'],
  200: ['GET', '/v1/field/sync'],
  201: ['PUT', '/v1/field/me/availability'],
  202: ['GET', '/v1/field/slots'],
  203: ['GET', '/v1/field/visits'],
  204: ['GET', '/v1/field/orders'],
  // Ads (ads-service D-73), wired in D-79 P1.
  120: ['GET', `${ADS}/overview`],
  121: ['GET', `${ADS}/objectives`],
  122: ['GET', `${ADS}/eligible-products`],
  123: ['POST', `${ADS}/bookings`],
  124: ['PATCH', `${ADS}/bookings/{id}`],
  125: ['DELETE', `${ADS}/bookings/{id}`],
  126: ['POST', `${ADS}/audience/estimate`],
  127: ['GET', `${ADS}/placements`],
  128: ['GET', `${ADS}/placements/{id}/calendar`], // {id} = placement code
  129: ['POST', `${ADS}/fare-quote`],
  130: ['POST', `${ADS}/bookings/{id}/hold`],
  131: ['GET', `${ADS}/bookings/{id}/destinations`],
  132: ['PATCH', `${ADS}/bookings/{id}`], // creative + destination are fields of the booking
  133: ['GET', `${ADS}/bookings/{id}/review`],
  134: ['POST', `${ADS}/bookings/{id}/pay`],
  135: ['POST', `${ADS}/bookings/{id}/pay/verify`],
  136: ['GET', `${ADS}/bookings`],
  137: ['GET', `${ADS}/bookings/{id}`],
  138: ['POST', `${ADS}/bookings/{id}/resubmit`],
  139: ['GET', `${ADS}/bookings/{id}/refund-quote`],
  140: ['POST', `${ADS}/bookings/{id}/cancel`],
  141: ['POST', `${ADS}/bookings/{id}/change-dates`],
  142: ['GET', `${ADS}/invoices/{id}/pdf`],
  143: ['GET', `${ADS}/creatives/templates`],
  144: ['GET', `${ADS}/brand-kit`],
  145: ['PUT', `${ADS}/brand-kit`],
  146: ['POST', '/v1/upload'], // purpose=ad_creative: the signed receipt goes into renditions / brand kit
  147: ['GET', `${ADS}/creatives`],
  148: ['POST', `${ADS}/creatives`],
  149: ['GET', `${ADS}/creatives/{id}`],
  150: ['PUT', `${ADS}/creatives/{id}`],
  151: ['POST', `${ADS}/creatives/{id}/precheck`],
  152: ['PUT', `${ADS}/creatives/{id}/renditions`],
  153: ['GET', `${ADS}/campaigns`],
  154: ['GET', `${ADS}/campaigns/{id}`],
  155: ['GET', `${ADS}/wallet`],
  156: ['GET', `${ADS}/wallet/ledger`],
  157: ['POST', `${ADS}/wallet/topups`],
  158: ['POST', `${ADS}/wallet/topups/{id}/verify`],
  160: ['GET', `${ADS}/performance/summary`],
  161: ['GET', `${ADS}/performance/funnel`],
  162: ['GET', `${ADS}/performance/by-territory`],
  163: ['GET', `${ADS}/performance/export`],
};

/** Existing helper endpoints the documented flows need (no row of their own in the API List). */
const AUX = {
  postMeMfaTotpConfirm: [5, 'POST', '/v1/auth/me/mfa/totp/confirm', 'Confirm the first authenticator code to finish 2FA setup'],
  getNotificationsUnreadCount: [11, 'GET', '/v1/notifications/unread-count', 'Bell badge count'],
  postNotificationsReadAll: [12, 'POST', '/v1/notifications/read-all', 'Mark every notification read'],
  postAuthInvitationsAccept: [2, 'POST', '/v1/auth/auth/invitations/accept', 'Accept the emailed invitation code and set the first password'],
  getVendorAdsTerritories: [126, 'GET', `${ADS}/territories`, 'Districts and mandals for the audience picker'],
  postVendorAdsPaymentsByIdMockPay: [134, 'POST', `${ADS}/payments/{id}/mock-pay`, 'DEV ONLY: answer a mock-gateway checkout (404 on a real gateway)'],
  postVendorAdsBookingsByIdRelease: [130, 'POST', `${ADS}/bookings/{id}/release`, 'Give the held seats back'],
  postVendorApplicationsByIdUploadTicket: [28, 'POST', '/v1/vendor-applications/{id}/upload-ticket', '5-minute ticket for POST /v1/upload?purpose=vendor_kyc (X-Applicant-Ticket)'],
  postVendorApplicationsResumeLinkRequest: [24, 'POST', '/v1/vendor-applications/resume-link/request', 'Ask for a resume link by mobile or email (same answer either way)'],
  postVendorApplicationsResumeStart: [24, 'POST', '/v1/vendor-applications/resume/start', 'Open a resume link: a code to the mobile on file'],
  postVendorApplicationsResumeVerify: [24, 'POST', '/v1/vendor-applications/resume/verify', 'Verify the resume code: opens a new applicant session'],
  postVendorAgreementsByIdDecline: [39, 'POST', '/v1/vendor/agreements/{id}/decline', 'Decline a sent agreement with a reason'],
  getVendorOnboardingAcknowledgements: [35, 'GET', '/v1/vendor/onboarding/acknowledgements', 'What the signed-in user acknowledged'],
  getVendorLeadsDigest: [197, 'GET', '/v1/vendor/leads/digest', 'Read my daily digest setting'],
  postVendorQuotationsByIdWithdraw: [62, 'POST', '/v1/vendor/quotations/{id}/withdraw', 'Take a quotation back before FarmX decides (reason)'],
  getVendorPurchaseOrdersByIdDocumentsByDocIdFile: [66, 'GET', '/v1/vendor/purchase-orders/{id}/documents/{docId}/file', 'Download one of your PO papers'],
  getVendorReportsExportsByJobIdDownload: [103, 'GET', '/v1/vendor/reports/exports/{jobId}/download', 'Download a ready export (kept 24 hours)'],
};

/** Rows without a web-portal screen. Each has its reason in the workbook. */
const SCOPE = {
  13: 'mobile', // push token for the mobile apps
  47: 'system', // inbound-email webhook
  159: 'system', // Razorpay webhook
  190: 'system', // telephony webhook
  189: 'field-app', // WhatsApp bridge: Field app only (V-30)
  200: 'field-app',
  201: 'field-app',
  202: 'field-app',
  203: 'field-app',
  204: 'field-app',
};

/** Callable without a signed-in user: sign-in, password reset, public onboarding. */
const isAnonymous = (n, surface) => [1, 3, 4].includes(n) || /^Public/.test(surface);

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Same naming as the admin's generated client: method + path words, `{id}` -> `ById`. */
export function keyOf(method, path) {
  const words = path
    .split('/')
    .filter(Boolean)
    .map((seg) => {
      const param = /^\{(\w+)\}$/.exec(seg);
      return (param ? `By-${param[1]}` : seg).split(/[-_]/).map(cap).join('');
    });
  return method.toLowerCase() + words.join('');
}

const q = (s) => JSON.stringify(s);

const [head, ...body] = readCsv(API_CSV);
if (head.join('|') !== '#|Module|Method|Endpoint|Purpose|App / surface|Roles|Screen|Requirement IDs')
  throw new Error(`Unexpected API List header: ${head.join('|')}`);

const ops = body
  .filter((r) => Number(r[0]) >= 1 && Number(r[0]) <= 204)
  .map(([n, module, method, path, purpose, surface, roles, screen, req]) => ({
    n: Number(n),
    key: keyOf(method, path),
    module,
    method,
    path,
    purpose,
    surface,
    roles,
    screen,
    req,
  }));

if (ops.length !== 204) throw new Error(`Expected 204 vendor rows, found ${ops.length}`);
const keys = new Set(ops.map((o) => o.key));
if (keys.size !== ops.length) throw new Error('Duplicate op keys');

const lines = ops.map((o) => {
  const live = LIVE[o.n] ? `{ method: ${q(LIVE[o.n][0])}, path: ${q(LIVE[o.n][1])} }` : 'null';
  return (
    `  ${o.key}: { n: ${o.n}, method: ${q(o.method)}, path: ${q(o.path)}, live: ${live}, ` +
    `anonymous: ${isAnonymous(o.n, o.surface)}, scope: ${q(SCOPE[o.n] ?? 'ui')}, module: ${q(o.module)}, ` +
    `purpose: ${q(o.purpose)}, surface: ${q(o.surface)}, roles: ${q(o.roles)}, screen: ${q(o.screen)}, req: ${q(o.req)} },`
  );
});

const aux = Object.entries(AUX).map(
  ([key, [supports, method, path, purpose]]) =>
    `  ${key}: { supports: ${supports}, method: ${q(method)}, path: ${q(path)}, purpose: ${q(purpose)} },`,
);

writeFileSync(
  OUT,
  `// Generated by scripts/gen-ops.mjs from the API List CSV (rows #1–204). Do not edit: run \`npm run gen:ops\`.
export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
/** ui = has a portal screen; the rest are listed in the workbook with their reason. */
export type OpScope = 'ui' | 'system' | 'mobile' | 'field-app';

export interface VendorOp {
  /** Row # in the API List. */
  readonly n: number;
  readonly method: Method;
  /** Documented path. */
  readonly path: string;
  /** Existing backend endpoint used instead (gateway path). null = not built yet. */
  readonly live: { readonly method: Method; readonly path: string } | null;
  readonly anonymous: boolean;
  readonly scope: OpScope;
  readonly module: string;
  readonly purpose: string;
  readonly surface: string;
  readonly roles: string;
  readonly screen: string;
  readonly req: string;
}

export const OPS = {
${lines.join('\n')}
} as const satisfies Record<string, VendorOp>;

export type OpKey = keyof typeof OPS;

/** Existing endpoints a documented flow also needs (\`supports\` = API List row #). */
export const AUX = {
${aux.join('\n')}
} as const;

export type AuxKey = keyof typeof AUX;
`,
);

console.log(`ops.ts: ${ops.length} ops (${Object.keys(LIVE).length} live), ${aux.length} aux`);
