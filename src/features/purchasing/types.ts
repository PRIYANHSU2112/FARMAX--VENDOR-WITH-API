import type { Decimal, IsoDateTime } from '@/api/types';

/* Shapes of the vendor-service procurement routes (D-79 P6, API #57–68). Money is rupees as a decimal string. */

/** GET /vendor/rate-card (API #57): agreed, effective-dated rates; the vendor cannot change them. */
export interface RateCardLine {
  /** `<agreementNo>/<rateId>`: what a quotation line quotes against. */
  rateId: string;
  agreementId: string;
  agreementNo: string;
  variantId: string | null;
  sku: string | null;
  item: string;
  pack: string | null;
  rate: Decimal;
  unit: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  inForce: boolean;
  /** In force, tied to a product and inside a covered licence category. */
  quotable: boolean;
}

export type QuotationStatus = 'DRAFT' | 'SUBMITTED' | 'ACCEPTED' | 'RETURNED' | 'REJECTED' | 'WITHDRAWN' | 'EXPIRED';

/** GET /vendor/quotations (API #58). */
export interface QuotationRow {
  quotationId: string;
  number: string;
  /** Drafted from the demand forecast, or started by hand. */
  source: 'FORECAST' | 'MANUAL';
  status: QuotationStatus;
  lineCount: number;
  value: Decimal;
  validUntil: string;
  warehouseId: string | null;
  requiredBy: string | null;
  createdAt: IsoDateTime;
  submittedAt: IsoDateTime | null;
  decidedAt: IsoDateTime | null;
  poId: string | null;
  poRequestNo: string | null;
  /** Accepted, the PO is still being raised. */
  poPending: boolean;
  version: number;
}

export interface QuotationLine {
  lineId: string;
  variantId: string;
  sku: string | null;
  item: string;
  pack: string | null;
  unit: string;
  suggestedQty: number | null;
  quantity: number;
  saleOrReturn: boolean;
  /** Discount ladder the line sells under (agreed ladders only). */
  ladder: string | null;
  /** From the rate card: locked. */
  rate: Decimal;
  amount: Decimal;
  state: 'SUGGESTED' | 'ACCEPTED' | 'AMENDED' | 'REMOVED';
}

/** GET /vendor/quotations/{id} (API #60). */
export interface QuotationDetail extends QuotationRow {
  lines: QuotationLine[];
  ladders: string[];
  /** Why FarmX returned or rejected it. */
  note: string | null;
  vendorNote: string | null;
}

export type PoStatus =
  | 'PREPARING'
  | 'AWAITING_APPROVAL'
  | 'APPROVED'
  | 'DISPATCHED'
  | 'PARTIALLY_RECEIVED'
  | 'RECEIVED'
  | 'CLOSED'
  | 'REJECTED'
  | 'CANCELLED';
export type MatchState = 'WAITING' | 'MATCHED' | 'WITHIN_TOLERANCE' | 'VARIANCE';

/** GET /vendor/purchase-orders (API #63). */
export interface PoRow {
  poId: string;
  number: string;
  requestNo: string;
  node: string | null;
  status: PoStatus;
  approvalsDone: number;
  approvalsNeeded: number;
  docsReady: number;
  docsNeeded: number;
  nextBlocker: string | null;
  match: MatchState;
  value: Decimal | null;
  orderedUnits: number;
  dispatchedUnits: number;
  acceptedUnits: number;
  requiredBy: string | null;
  createdAt: IsoDateTime;
}

export interface PoLine {
  lineId: string;
  variantId: string;
  sku: string | null;
  item: string;
  pack: string | null;
  batchExpectation: string;
  qty: number;
  dispatchedQty: number;
  remainingQty: number;
  receivedQty: number;
  acceptedQty: number;
  rate: Decimal | null;
  taxPct: number | null;
  amount: Decimal | null;
  saleOrReturn: boolean;
  coldChain: boolean;
}

export interface PoDispatch {
  dispatchId: string;
  dispatchNo: string;
  /** PENDING: the warehouse has not taken it yet; FAILED: refused (see problem). */
  status: 'PENDING' | 'SENT' | 'FAILED';
  vehicleNo: string;
  driverName: string;
  driverMobile: string;
  loggerId: string | null;
  etaAt: IsoDateTime;
  units: number;
  value: Decimal;
  createdAt: IsoDateTime;
  sentAt: IsoDateTime | null;
  problem: string | null;
}

/** GET /vendor/purchase-orders/{id} (API #64). */
export interface PoDetail extends Omit<PoRow, 'orderedUnits' | 'dispatchedUnits' | 'acceptedUnits' | 'requiredBy'> {
  deliveryFrom: IsoDateTime | null;
  deliveryTo: string | null;
  coldChain: string | null;
  approver: string | null;
  note: string | null;
  lines: PoLine[];
  dispatches: PoDispatch[];
}

export type DocType = 'PROFORMA' | 'CHALLAN' | 'EWAY_BILL' | 'GOODS_ON_APPROVAL';

export interface PoDocument {
  documentId: string | null;
  type: DocType;
  label: string;
  status: 'MISSING' | 'UPLOADED' | 'ACCEPTED' | 'REJECTED';
  /** Needed for the next dispatch (shown, not needed: e-way bill under ₹50,000). */
  required?: boolean;
  docNo: string | null;
  amount: Decimal | null;
  validUntil: string | null;
  fileName: string | null;
  uploadedAt: IsoDateTime | null;
  reason: string | null;
}

/** GET /vendor/purchase-orders/{id}/documents (API #66): papers for the next dispatch, then those sent. */
export interface PoDocuments {
  items: PoDocument[];
  complete: boolean;
  missing: DocType[];
  hint: string;
  dispatches: { dispatchId: string; dispatchNo: string; status: PoDispatch['status']; items: PoDocument[] }[];
}

/** GET /vendor/purchase-orders/{id}/three-way-match (API #68). */
export interface MatchLine {
  lineId: string;
  variantId: string;
  item: string;
  poQty: number;
  grnQty: number | null;
  invoiceQty: number | null;
  poRate: Decimal | null;
  invoiceRate: Decimal | null;
  tolerancePct: number;
  variance: Decimal | null;
  state: MatchState;
}

export interface MatchResult {
  tolerancePct: number;
  state: MatchState;
  amounts: { proforma: Decimal | null; expected: Decimal | null; variance: Decimal | null; state: MatchState };
  lines: MatchLine[];
}
