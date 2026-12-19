import { describe, expect, it } from 'vitest';

import type { QuotationLine } from '../types';
import { activeQuotationLines, linesToSend, patchQuotationDraft, submitBlocker } from './quotationDraft';

const line = (lineId: string, quantity: number, state: QuotationLine['state'] = 'AMENDED'): QuotationLine => ({
  lineId,
  variantId: `var-${lineId}`,
  sku: `SKU-${lineId}`,
  item: `Item ${lineId}`,
  pack: '1 L',
  unit: 'BTL',
  suggestedQty: null,
  quantity,
  saleOrReturn: true,
  ladder: 'STANDARD',
  rate: '100.00',
  amount: String(quantity * 100),
  state,
});

describe('quotation draft state sync', () => {
  it('re-syncs cleanly when server version increments after save', () => {
    const v3 = { quotationId: 'q-1', version: 3, lines: [line('1', 10000)] };
    const edited = patchQuotationDraft(v3, null, '1', { quantity: 10010, state: 'AMENDED' });
    expect(activeQuotationLines(v3, edited)).not.toEqual(v3.lines);

    // Even if `draft` wasn't cleared yet, bumping to v4 ignores stale v3 draft instead of becoming dirty again.
    const v4 = { quotationId: 'q-1', version: 4, lines: [line('1', 10010)] };
    const rowsAtV4 = activeQuotationLines(v4, edited);
    expect(rowsAtV4).toEqual(v4.lines);
    expect(JSON.stringify(rowsAtV4) === JSON.stringify(v4.lines)).toBe(true);
  });

  it('drops previous edits when switching to another quotation', () => {
    const q1 = { quotationId: 'q-1', version: 1, lines: [line('1', 10)] };
    const q2 = { quotationId: 'q-2', version: 1, lines: [line('1', 25)] };
    const draft = patchQuotationDraft(q1, null, '1', { quantity: 99 });
    expect(activeQuotationLines(q2, draft)).toEqual(q2.lines);
  });
});

describe('submitting a quotation', () => {
  const states = (rows: QuotationLine[]) => rows.map((l) => l.state);

  it('opens Submit with one filled line; rate-card lines left at 0 are dropped only on submit', () => {
    const rows = [line('1', 110, 'ACCEPTED'), line('2', 0, 'SUGGESTED'), line('3', 0, 'SUGGESTED')];
    expect(submitBlocker(rows)).toBeNull();
    expect(states(linesToSend(rows, true))).toEqual(['ACCEPTED', 'REMOVED', 'REMOVED']);
    expect(states(linesToSend(rows, false))).toEqual(['ACCEPTED', 'SUGGESTED', 'SUGGESTED']);
  });

  it('never sends a kept line with quantity 0 (the server refuses it)', () => {
    const rows = [line('1', 5), line('2', 0, 'AMENDED'), line('3', 0, 'ACCEPTED')];
    expect(states(linesToSend(rows, false))).toEqual(['AMENDED', 'REMOVED', 'REMOVED']);
  });

  it('stays closed with nothing filled in, or a suggested quantity not decided yet', () => {
    expect(submitBlocker([line('1', 0, 'SUGGESTED'), line('2', 0)])).toBe('Type a quantity for at least one item');
    expect(submitBlocker([line('1', 5, 'REMOVED')])).toBe('Type a quantity for at least one item');
    expect(submitBlocker([line('1', 5), line('2', 40, 'SUGGESTED')])).toBe('1 line(s) still to decide');
  });
});
