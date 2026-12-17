import type { Decimal, IsoDateTime } from '@/api/types';

/* V-09a / V-09b (Design Book p14–15), answered by vendor-service (D-79 P2 on the D-77 ledger). */

/** GET /vendor/settlements/summary (API #79): this IST month. */
export interface SettlementSummary {
  month: string;
  settled: Decimal;
  pending: Decimal;
  inTransit: Decimal;
  /** Sale reversals this month. */
  creditNotes: Decimal;
  deductions: Decimal;
  /** Paid by manual bank transfer: the rail is not recorded. */
  nextPayout: { date: string; amount: Decimal; rail: null; accountMasked: string | null; ifsc: string | null } | null;
}

export type RunStatus = 'SCHEDULED' | 'PROCESSING' | 'PAID' | 'FAILED' | 'HELD';

/** GET /vendor/settlements/payout-runs (API #80). TDS / TCS: null until FarmX computes them. */
export interface PayoutRun {
  runId: string;
  runNo: string;
  runDate: string;
  orders: number;
  units: number;
  gross: Decimal;
  deductions: Decimal;
  tds: Decimal | null;
  tcs: Decimal | null;
  net: Decimal;
  rail: null;
  status: RunStatus;
  utr: string | null;
  /** "Invoice INV-204 (VIN-2612-0003) does not match: …" */
  heldReason: string | null;
  paidAt: IsoDateTime | null;
}

/** GET /vendor/settlements/payout-runs/{id} (API #81). */
export interface PayoutRunDetail extends PayoutRun {
  timeline: { at: IsoDateTime; status: RunStatus; note: string | null }[];
}

/** GET /vendor/settlements/invoices (API #85). */
export interface TaxInvoice {
  invoiceId: string;
  invNo: string;
  number: string;
  invoiceDate: string;
  from: string;
  to: string;
  units: number;
  amount: Decimal;
  fileName: string;
  uploadedAt: IsoDateTime;
  status: 'CHECKING' | 'MATCHED' | 'MISMATCH';
  /** FarmX finance reviewed the mismatch. */
  resolved: boolean;
  mismatch: string | null;
  sold: { units: number; amount: Decimal; unpriced: number };
  /** Run numbers this invoice holds. */
  heldRuns: string[];
}

/** GET /vendor/settlements/statement?month=YYYY-MM (API #82). */
export interface Statement {
  /** `statement-YYYY-MM`: the month as a PDF through API #86. */
  statementId: string;
  month: string;
  opening: Decimal;
  sales: Decimal;
  reversals: Decimal;
  deductions: Decimal;
  tds: Decimal | null;
  tcs: Decimal | null;
  payouts: Decimal;
  closing: Decimal;
  byProduct: { product: string; sales: Decimal }[];
  creditNoteId: string | null;
  gstDocumentId: string | null;
}

/** GET /vendor/settlements/deductions?month=YYYY-MM (API #83). */
export interface Deduction {
  deductionId: string;
  dedNo: string;
  type: 'STORAGE' | 'OTHER';
  label: string;
  reason: string;
  amount: Decimal;
  gst: Decimal | null;
  status: 'APPROVED' | 'APPLIED';
  at: IsoDateTime;
  /** GST document (API #86): not available yet. */
  documentId: string | null;
}
