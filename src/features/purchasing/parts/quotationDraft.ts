import type { QuotationDetail, QuotationLine } from '../types';

export interface QuotationDraft {
  key: string;
  lines: QuotationLine[];
}

/** Snapshot key tying local line edits to one server quotation version. */
export const quotationVersionKey = (d: Pick<QuotationDetail, 'quotationId' | 'version'>): string =>
  `${d.quotationId}:${String(d.version)}`;

/** Lines displayed in the editor: local draft if it belongs to the current server version, else server lines. */
export const activeQuotationLines = (
  detail: Pick<QuotationDetail, 'quotationId' | 'version' | 'lines'> | undefined,
  draft: QuotationDraft | null,
): QuotationLine[] => {
  if (detail === undefined) return [];
  const key = quotationVersionKey(detail);
  return draft !== null && draft.key === key ? draft.lines : detail.lines;
};

/** Applies a single-line change onto the current version's lines without mutating server data. */
export const patchQuotationDraft = (
  detail: Pick<QuotationDetail, 'quotationId' | 'version' | 'lines'>,
  draft: QuotationDraft | null,
  lineId: string,
  change: Partial<QuotationLine>,
): QuotationDraft => {
  const key = quotationVersionKey(detail);
  const base = draft !== null && draft.key === key ? draft.lines : detail.lines;
  return {
    key,
    lines: base.map((l) => (l.lineId === lineId ? { ...l, ...change } : l)),
  };
};

export const isKept = (l: Pick<QuotationLine, 'state'>): boolean => l.state === 'ACCEPTED' || l.state === 'AMENDED';

/**
 * Quantity 0 means "not offered": the server keeps a line only from 1 unit up, so a kept line at 0 is
 * saved as removed. Submitting also drops the rate-card lines the vendor never filled in.
 */
export const linesToSend = (rows: readonly QuotationLine[], submitting: boolean): QuotationLine[] =>
  rows.map((l) => (l.quantity < 1 && (isKept(l) || (submitting && l.state === 'SUGGESTED')) ? { ...l, state: 'REMOVED' } : l));

/** Why the quotation cannot be submitted yet; null = it can. */
export const submitBlocker = (rows: readonly QuotationLine[]): string | null => {
  const undecided = rows.filter((l) => l.state === 'SUGGESTED' && l.quantity > 0).length;
  if (undecided > 0) return `${String(undecided)} line(s) still to decide`;
  return rows.some((l) => isKept(l) && l.quantity > 0) ? null : 'Type a quantity for at least one item';
};
