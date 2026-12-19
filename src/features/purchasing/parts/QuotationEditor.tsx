import { useQueryClient } from '@tanstack/react-query';
import { Check, Lock, Save, Send, Undo2, X, XCircle } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { api } from '@/api/client';
import { errorMessage } from '@/api/errors';
import { useVendorAction, type ReadState } from '@/api/vendor';
import { EmptyState } from '@/components/common/states';
import { ActionButton } from '@/components/data/ActionButton';
import { DataTable, type Column } from '@/components/data/DataTable';
import { Pill } from '@/components/data/Pill';
import { Section } from '@/components/data/Section';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';
import { formatInrShort, formatMoney, formatNumber, toNumber } from '@/lib/format';

import type { QuotationDetail, QuotationLine } from '../types';
import { QUOTATION } from './labels';
import { activeQuotationLines, patchQuotationDraft, type QuotationDraft } from './quotationDraft';

const SCREEN = 'V-06a';

const kept = (l: QuotationLine) => l.state === 'ACCEPTED' || l.state === 'AMENDED';

/** Lines of one quotation: accept, amend or remove each, then save (API #61), submit (API #62) or withdraw. */
export function QuotationEditor({ detail, onChanged }: { detail: ReadState<QuotationDetail>; onChanged: () => void }) {
  const queryClient = useQueryClient();
  const save = useVendorAction<QuotationDetail>('patchVendorQuotationsById');
  const submit = useVendorAction<QuotationDetail>('postVendorQuotationsByIdSubmit');
  const [draft, setDraft] = useState<QuotationDraft | null>(null);
  const [withdrawing, setWithdrawing] = useState(false);
  const [reason, setReason] = useState('');
  const [withdrawBusy, setWithdrawBusy] = useState(false);
  const d = detail.data;
  const editable = d?.status === 'DRAFT' || d?.status === 'RETURNED';
  const rows = activeQuotationLines(d, draft);
  const dirty = d !== undefined && JSON.stringify(rows) !== JSON.stringify(d.lines);
  const total = rows.filter(kept).reduce((t, l) => t + l.quantity * toNumber(l.rate), 0);
  const undecided = rows.filter((l) => l.state === 'SUGGESTED').length;
  const canWithdraw = d?.status === 'DRAFT' || d?.status === 'SUBMITTED' || d?.status === 'RETURNED';
  const patch = (id: string, change: Partial<QuotationLine>) => {
    if (d === undefined) return;
    setDraft((cur) => patchQuotationDraft(d, cur, id, change));
  };
  const fail = (e: unknown) => toast.error(errorMessage(e));
  const done = (message: string, updated?: QuotationDetail) => {
    if (updated !== undefined && 'lines' in updated && Array.isArray(updated.lines) && d !== undefined) {
      queryClient.setQueriesData<QuotationDetail>(
        { queryKey: ['getVendorQuotationsById', { id: d.quotationId }] },
        updated,
      );
    }
    setDraft(null);
    setWithdrawing(false);
    toast.success(message);
    onChanged();
  };

  const columns: Column<QuotationLine>[] = [
    {
      key: 'item',
      label: 'Item',
      cell: (l) => (
        <span className={cn(l.state === 'REMOVED' && 'line-through opacity-50')}>
          <span className="font-medium">{l.item}</span>
          <span className="block text-xs text-muted-foreground">{l.pack}</span>
        </span>
      ),
    },
    {
      key: 'suggested',
      label: 'Suggested',
      align: 'right',
      cell: (l) => <span className="num text-muted-foreground">{l.suggestedQty === null ? '—' : formatNumber(l.suggestedQty)}</span>,
    },
    {
      key: 'qty',
      label: 'Quantity',
      align: 'right',
      cell: (l) =>
        editable && l.state !== 'REMOVED' ? (
          <input
            type="number"
            min={0}
            step={1}
            aria-label={`Quantity of ${l.item}`}
            value={l.quantity}
            onChange={(e) => patch(l.lineId, { quantity: Math.max(0, Math.floor(Number(e.target.value) || 0)), state: 'AMENDED' })}
            className="field-input h-9 w-24 text-right"
          />
        ) : (
          <span className="num">{formatNumber(l.quantity)}</span>
        ),
    },
    {
      key: 'sor',
      label: 'Sale or return',
      cell: (l) => (
        <input
          type="checkbox"
          aria-label={`Sale or return for ${l.item}`}
          checked={l.saleOrReturn}
          disabled={!editable || l.state === 'REMOVED'}
          onChange={(e) => patch(l.lineId, { saleOrReturn: e.target.checked })}
          className="size-4 accent-[var(--primary)]"
        />
      ),
    },
    {
      key: 'ladder',
      label: 'Ladder',
      cell: (l) =>
        editable && l.state !== 'REMOVED' ? (
          <select
            aria-label={`Ladder for ${l.item}`}
            value={l.ladder ?? ''}
            onChange={(e) => patch(l.lineId, { ladder: e.target.value === '' ? null : e.target.value })}
            className="field-input h-9 w-auto"
          >
            <option value="">None</option>
            {(d?.ladders ?? []).map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        ) : (
          (l.ladder ?? '—')
        ),
    },
    {
      key: 'rate',
      label: 'Rate',
      align: 'right',
      cell: (l) => (
        <span className="num inline-flex items-center gap-1" title="From the rate card">
          <Lock className="size-3 text-muted-foreground" /> {formatMoney(toNumber(l.rate), true)}
        </span>
      ),
    },
    {
      key: 'act',
      label: '',
      align: 'right',
      cell: (l) =>
        editable &&
        (l.state === 'REMOVED' ? (
          <Button size="sm" variant="ghost" onClick={() => patch(l.lineId, { state: 'ACCEPTED' })}>
            <Undo2 /> Restore
          </Button>
        ) : (
          <span className="inline-flex gap-1">
            {l.state !== 'ACCEPTED' && (
              <Button size="icon-sm" variant="ghost" aria-label={`Accept ${l.item}`} onClick={() => patch(l.lineId, { state: 'ACCEPTED' })}>
                <Check />
              </Button>
            )}
            <Button size="icon-sm" variant="ghost" aria-label={`Remove ${l.item}`} onClick={() => patch(l.lineId, { state: 'REMOVED' })}>
              <X />
            </Button>
          </span>
        )),
    },
  ];

  return (
    <Section
      screen={SCREEN}
      title="Quotation lines"
      label={d === undefined ? 'Quotation' : `Quotation ${d.number}`}
      hint={d === undefined ? undefined : `${d.source === 'FORECAST' ? 'Drafted from your demand forecast' : 'Started by hand'} · rates come from the rate card`}
      actions={d !== undefined && <Pill tone={QUOTATION[d.status].tone}>{QUOTATION[d.status].label}</Pill>}
      state={detail}
      bodyClassName="px-0 py-0 sm:px-0"
    >
      {(q) => (
        <div>
          {q.note !== null && <p className="mx-4 mt-4 rounded-xl bg-warning/10 px-3 py-2 text-sm text-warning sm:mx-5">{q.status === 'WITHDRAWN' ? 'You' : 'FarmX'}: {q.note}</p>}
          <DataTable columns={columns} rows={rows} rowKey={(l) => l.lineId} empty={<EmptyState compact title="No lines" />} />
          <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 sm:px-5">
            <p className="text-sm">
              Total <span className="num font-bold">{formatInrShort(total)}</span>
              {editable && undecided > 0 && <span className="ml-2 text-xs text-warning">{`${String(undecided)} line(s) still to decide`}</span>}
              {q.poRequestNo !== null && <span className="ml-2 text-xs text-muted-foreground">{`PO ${q.poRequestNo}`}</span>}
              {q.poPending && <span className="ml-2 text-xs text-muted-foreground">PO being raised</span>}
            </p>
            {editable && (
              <div className="flex gap-2">
                <ActionButton
                  action={save}
                  variant="outline"
                  disabled={!dirty}
                  onClick={() =>
                    void save
                      .run({
                        params: { id: q.quotationId },
                        body: {
                          // A suggested line stays undecided: only the vendor's own decisions are sent.
                          lines: rows.map(({ lineId, quantity, saleOrReturn, ladder, state }) => ({ lineId, quantity, saleOrReturn, ladder, ...(state === 'SUGGESTED' ? {} : { state }) })),
                          expectedVersion: q.version,
                        },
                      })
                      .then((saved) => {
                        save.reset();
                        done('Saved', saved);
                      })
                      .catch(fail)
                  }
                >
                  <Save /> Save
                </ActionButton>
                <ActionButton
                  action={submit}
                  disabled={dirty || undecided > 0 || !rows.some(kept)}
                  title={dirty ? 'Save the changes first' : undecided > 0 ? 'Accept, change or remove every suggested line first' : undefined}
                  onClick={() =>
                    void submit
                      .run({ params: { id: q.quotationId } })
                      .then((submitted) => {
                        submit.reset();
                        done('Submitted to FarmX', submitted);
                      })
                      .catch(fail)
                  }
                >
                  <Send /> Submit
                </ActionButton>
              </div>
            )}
          </div>
          {canWithdraw && (
            <div className="border-t px-4 py-3 sm:px-5">
              {withdrawing ? (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input aria-label="Reason for withdrawing" placeholder="Why you withdraw it (FarmX sees this)" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} />
                  <Button
                    variant="outline"
                    disabled={reason.trim().length < 5 || withdrawBusy}
                    onClick={() => {
                      setWithdrawBusy(true);
                      void api
                        .aux('postVendorQuotationsByIdWithdraw', { params: { id: q.quotationId }, body: { reason: reason.trim() } })
                        .then(() => done('Quotation withdrawn'))
                        .catch(fail)
                        .finally(() => setWithdrawBusy(false));
                    }}
                  >
                    <XCircle /> Withdraw
                  </Button>
                </div>
              ) : (
                <button type="button" className="text-xs text-muted-foreground underline" onClick={() => setWithdrawing(true)}>
                  Withdraw this quotation
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </Section>
  );
}
