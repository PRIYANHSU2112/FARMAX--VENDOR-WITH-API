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
