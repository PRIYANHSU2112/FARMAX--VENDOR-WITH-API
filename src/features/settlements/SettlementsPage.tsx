import { ArrowDownRight, CalendarClock, FileText, Hourglass, Landmark, Receipt, Truck, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';

import { errorMessage } from '@/api/errors';
import { useVendorAction, useVendorList, useVendorQuery } from '@/api/vendor';
import { FormField } from '@/components/common/FormField';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/states';
import { type Column } from '@/components/data/DataTable';
import { DateRangeFilter } from '@/components/data/DateRangeFilter';
import { rangeOf, type DateRange } from '@/components/data/dateRange';
import { FilePickButton } from '@/components/data/FilePickButton';
import { ListPanel } from '@/components/data/ListPanel';
import { Pill } from '@/components/data/Pill';
import { FilterSelect } from '@/components/data/SearchBox';
import { Section } from '@/components/data/Section';
import { StatTiles, type StatTone } from '@/components/data/StatTiles';
import { Timeline } from '@/components/data/Timeline';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet } from '@/components/ui/sheet';
import { uploadDocument } from '@/api/upload';
import { DOC_ACCEPT } from '@/lib/files';
import { formatDate, formatDateTime, formatInrShort, formatMoney, formatNumber, toNumber } from '@/lib/format';

import type { PayoutRun, PayoutRunDetail, RunStatus, SettlementSummary, TaxInvoice } from './types';

const SCREEN = 'V-09a';
const money = (d: string | number) => formatMoney(toNumber(d), true);
/** TDS / TCS are not computed by FarmX yet. */
const tax = (d: string | null) => (d === null ? '—' : money(d));

const RUN: Record<RunStatus, { label: string; tone: StatTone }> = {
  SCHEDULED: { label: 'Scheduled', tone: 'muted' },
  PROCESSING: { label: 'Processing', tone: 'info' },
  PAID: { label: 'Paid', tone: 'success' },
  FAILED: { label: 'Not paid · moved to the next run', tone: 'danger' },
  HELD: { label: 'Held', tone: 'warning' },
};

const RUNS: Column<PayoutRun>[] = [
  { key: 'date', label: 'Run', cell: (r) => <span className="font-medium">{formatDate(r.runDate)} <span className="font-mono text-xs text-muted-foreground">{r.runNo}</span></span> },
  { key: 'orders', label: 'Orders · units', align: 'right', cell: (r) => <span className="num">{`${formatNumber(r.orders)} · ${formatNumber(r.units)}`}</span> },
  { key: 'gross', label: 'Gross', align: 'right', cell: (r) => <span className="num">{money(r.gross)}</span> },
  { key: 'ded', label: 'Deductions', align: 'right', cell: (r) => <span className="num text-danger">{`−${money(r.deductions)}`}</span> },
  { key: 'tax', label: 'TDS / TCS', align: 'right', hideOnCard: true, cell: (r) => <span className="num text-xs">{`${tax(r.tds)} / ${tax(r.tcs)}`}</span> },
  { key: 'net', label: 'Net', align: 'right', cell: (r) => <span className="num font-bold">{money(r.net)}</span> },
  { key: 'utr', label: 'UTR', hideOnCard: true, cell: (r) => <span className="font-mono text-xs">{r.utr ?? '—'}</span> },
  { key: 'status', label: 'Status', cell: (r) => <Pill tone={RUN[r.status].tone}>{RUN[r.status].label}</Pill> },
];

const INVOICES: Column<TaxInvoice>[] = [
  { key: 'no', label: 'Invoice', cell: (r) => <span className="font-mono text-[13px] font-semibold">{r.number}</span> },
  { key: 'period', label: 'Period', cell: (r) => `${formatDate(r.from)} – ${formatDate(r.to)}` },
  { key: 'amount', label: 'Invoiced · sold', align: 'right', cell: (r) => <span className="num">{`${money(r.amount)} · ${money(r.sold.amount)}`}</span> },
  { key: 'at', label: 'Uploaded', cell: (r) => formatDateTime(r.uploadedAt) },
  {
    key: 'status',
    label: 'Check',
    minWidth: 200,
    cell: (r) => (
      <span className="space-y-1">
        <Pill tone={r.status === 'MATCHED' ? 'success' : r.status === 'MISMATCH' ? 'danger' : 'info'}>
          {r.status === 'MATCHED' ? 'Matched' : r.status === 'MISMATCH' ? 'Mismatch' : 'Checking'}
        </Pill>
        {r.mismatch !== null && <span className="block text-xs text-danger">{r.mismatch}</span>}
        {r.heldRuns.length > 0 && !r.resolved && <span className="block text-xs text-warning">Holds run {r.heldRuns.join(', ')}</span>}
        {r.resolved && <span className="block text-xs text-muted-foreground">Reviewed by FarmX finance</span>}
      </span>
    ),
  },
];

const AMOUNT = /^\d{1,10}(\.\d{1,2})?$/;
const UNITS = /^-?\d{1,8}$/;
const paiseOf = (rupees: string) => Math.round(Number(rupees) * 100);

/** API #84: the file goes to POST /v1/upload?purpose=vendor_document first; its receipt comes with the invoice details. */
function InvoiceForm({ onDone }: { onDone: () => void }) {
  const upload = useVendorAction('postVendorSettlementsInvoices');
  const [number, setNumber] = useState('');
  const [invoiceDate, setInvoiceDate] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [units, setUnits] = useState('');
  const [amount, setAmount] = useState('');
  const ok = /^[A-Za-z0-9/_-]{1,40}$/.test(number.trim()) && invoiceDate !== '' && from !== '' && to !== '' && from <= to && UNITS.test(units.trim()) && AMOUNT.test(amount.trim());
  const send = async (file: File) => {
    const { receipt } = await uploadDocument(file, 'vendor_document');
    await upload.run({ body: { number: number.trim(), invoiceDate, from, to, units: Number(units.trim()), amountPaise: paiseOf(amount.trim()), receipt } });
    upload.reset();
    setNumber('');
    setAmount('');
    setUnits('');
    toast.success('Invoice uploaded and checked against your sales');
    onDone();
  };
  return (
    <div className="grid gap-3 rounded-xl border border-dashed p-3 sm:grid-cols-3 lg:grid-cols-[minmax(0,1fr)_150px_150px_150px_110px_140px_auto] lg:items-end">
      <FormField id="inv-no" label="Invoice number" required>
        <Input id="inv-no" value={number} maxLength={40} onChange={(e) => setNumber(e.target.value)} className="font-mono" />
      </FormField>
      <FormField id="inv-date" label="Invoice date" required>
        <Input id="inv-date" type="date" value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} />
      </FormField>
      <FormField id="inv-from" label="Sales from" required>
        <Input id="inv-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
      </FormField>
      <FormField id="inv-to" label="Sales to" required error={from !== '' && to !== '' && from > to ? 'Before the start' : undefined}>
        <Input id="inv-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
      </FormField>
      <FormField id="inv-units" label="Units" required help="Net of returns">
        <Input id="inv-units" inputMode="numeric" value={units} onChange={(e) => setUnits(e.target.value)} />
      </FormField>
      <FormField id="inv-amt" label="Amount (₹)" required help="Incl. GST">
        <Input id="inv-amt" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
      </FormField>
      <FilePickButton action={upload} accept={DOC_ACCEPT} disabled={!ok} onFile={(file) => void send(file).catch((e: unknown) => toast.error(errorMessage(e)))}>
        <Upload /> Choose file
      </FilePickButton>
    </div>
  );
}

function RunSheet({ runId, onClose }: { runId: string; onClose: () => void }) {
  const run = useVendorQuery<PayoutRunDetail>('getVendorSettlementsPayoutRunsById', { params: { id: runId } });
  const r = run.data;
  return (
    <Sheet open onOpenChange={(o) => !o && onClose()} title={r === undefined ? 'Payout run' : `Payout run ${formatDate(r.runDate)}`}>
      {r === undefined ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <div className="space-y-5">
          <StatTiles
            cols={2}
            items={[
              { label: 'Gross', value: money(r.gross) },
              { label: 'Deductions', value: `−${money(r.deductions)}`, tone: 'danger' },
              { label: 'TDS / TCS', value: `${tax(r.tds)} / ${tax(r.tcs)}` },
              { label: 'Net paid', value: money(r.net), tone: 'success' },
            ]}
          />
          <p className="text-sm">
            <Pill tone={RUN[r.status].tone}>{RUN[r.status].label}</Pill> <span className="text-muted-foreground">{r.runNo} · bank transfer</span>
            {r.utr !== null && <span className="ml-2 font-mono text-xs">UTR {r.utr}</span>}
          </p>
          {r.heldReason !== null && <p className="rounded-xl bg-warning/10 px-3 py-2 text-sm text-warning">{r.heldReason}</p>}
          <div>
            <p className="mb-2 text-sm font-semibold">Steps</p>
            <Timeline
              items={r.timeline.map((a, i) => ({
                key: `${a.at}-${String(i)}`,
                at: a.at,
                tone: RUN[a.status].tone,
                title: RUN[a.status].label,
                text: a.note ?? undefined,
              }))}
            />
          </div>
        </div>
      )}
    </Sheet>
  );
}

/** @screen V-09a Settlements: daily payout (Design Book p14): six tiles, payout runs, tax invoices. */
export function SettlementsPage() {
  const summary = useVendorQuery<SettlementSummary>('getVendorSettlementsSummary');
  const [range, setRange] = useState<DateRange>(() => rangeOf('30d'));
  const [status, setStatus] = useState<RunStatus | ''>('');
  const [runId, setRunId] = useState<string | null>(null);
  const query = useMemo(() => ({ from: range.from, to: range.to, status: status || undefined }), [range, status]);
  const runs = useVendorList<PayoutRun>('getVendorSettlementsPayoutRuns', query);
  const invoices = useVendorList<TaxInvoice>('getVendorSettlementsInvoices');

  return (
    <div className="space-y-5">
      <PageHeader
        title="Settlements"
        description="Paid daily for what sold, after deductions and tax"
        actions={
          <Button asChild variant="outline">
            <Link to="/settlements/statement">
              <FileText /> Monthly statement
            </Link>
          </Button>
        }
      />

      <Section screen={SCREEN} title="Six KPI tiles" label="Money position" state={summary}>
        {(s) => (
          <StatTiles
            cols={6}
            items={[
              { label: 'Settled', value: formatInrShort(toNumber(s.settled)), tone: 'success', icon: Landmark },
              { label: 'Pending', value: formatInrShort(toNumber(s.pending)), tone: 'warning', icon: Hourglass },
              { label: 'In transit', value: formatInrShort(toNumber(s.inTransit)), tone: 'info', icon: Truck },
              { label: 'Credit notes', value: formatInrShort(toNumber(s.creditNotes)), tone: 'primary', icon: Receipt },
              { label: 'Deductions', value: formatInrShort(toNumber(s.deductions)), tone: 'danger', icon: ArrowDownRight },
              {
                label: 'Next payout',
                value: s.nextPayout === null ? '—' : formatInrShort(toNumber(s.nextPayout.amount)),
                hint: s.nextPayout === null ? 'Nothing due' : `${formatDate(s.nextPayout.date)} · ${s.nextPayout.accountMasked ?? 'Payout account not set'}`,
                tone: 'muted',
                icon: CalendarClock,
              },
            ]}
          />
        )}
      </Section>

      <ListPanel
        screen={SCREEN}
        title="Payout runs"
        source={runs}
        columns={RUNS}
        rowKey={(r) => r.runId}
        onOpen={(r) => setRunId(r.runId)}
        toolbar={
          <>
            <FilterSelect
              label="Status"
              value={status}
              onChange={setStatus}
              disabled={runs.pending}
              options={[{ value: '', label: 'All statuses' }, ...(Object.keys(RUN) as RunStatus[]).map((s) => ({ value: s, label: RUN[s].label }))]}
            />
            <DateRangeFilter value={range} onChange={setRange} disabled={runs.pending} />
          </>
        }
        empty={<EmptyState compact title="No payout runs in these dates" />}
      />

      <ListPanel
        screen={SCREEN}
        title="Tax invoice upload"
        label="Tax invoices"
        hint="A run waits while its invoice does not match"
        source={invoices}
        columns={INVOICES}
        rowKey={(r) => r.invoiceId}
        above={<InvoiceForm onDone={() => void invoices.refetch()} />}
        empty={<EmptyState compact title="No invoices uploaded" />}
      />
      {runId !== null && <RunSheet runId={runId} onClose={() => setRunId(null)} />}
    </div>
  );
}
