import { ArrowLeft, Download, Lock, Truck, Upload } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { toast } from 'sonner';

import { api } from '@/api/client';
import { errorMessage } from '@/api/errors';
import { uploadDocument } from '@/api/upload';
import { useVendorAction, useVendorQuery } from '@/api/vendor';
import { FormField } from '@/components/common/FormField';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/states';
import { ActionButton } from '@/components/data/ActionButton';
import { DataTable, type Column } from '@/components/data/DataTable';
import { FilePickButton } from '@/components/data/FilePickButton';
import { PendingBanner } from '@/components/data/PendingApi';
import { Pill } from '@/components/data/Pill';
import { Section } from '@/components/data/Section';
import type { StatTone } from '@/components/data/StatTiles';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { screenOf } from '@/config/lookup';
import { saveBlob } from '@/lib/csv';
import { DOC_ACCEPT } from '@/lib/files';
import { formatDate, formatDateTime, formatMoney, formatNumber, toNumber } from '@/lib/format';
import { isMobile } from '@/lib/validate';

import { MATCH, PO } from './parts/labels';
import type { MatchLine, MatchResult, PoDetail, PoDispatch, PoDocument, PoDocuments, PoLine } from './types';

const SCREEN = 'V-06b';
const money = (v: string | null) => (v === null ? '—' : formatMoney(toNumber(v), true));
/** PO states a dispatch can go out in (the backend checks too). */
const OPEN: readonly string[] = ['APPROVED', 'DISPATCHED', 'PARTIALLY_RECEIVED'];

const LINES: Column<PoLine>[] = [
  {
    key: 'item',
    label: 'Item',
    cell: (l) => (
      <span>
        <span className="font-medium">{l.item}</span>
        <span className="block font-mono text-xs text-muted-foreground">
          {l.sku ?? '—'}
          {l.saleOrReturn && ' · sale or return'}
          {l.coldChain && ' · cold chain'}
        </span>
      </span>
    ),
  },
  { key: 'batch', label: 'Batch expectation', cell: (l) => <span className="text-xs">{l.batchExpectation}</span> },
  { key: 'qty', label: 'Ordered', align: 'right', cell: (l) => <span className="num">{formatNumber(l.qty)}</span> },
  { key: 'sent', label: 'Sent', align: 'right', cell: (l) => <span className="num">{formatNumber(l.dispatchedQty)}</span> },
  { key: 'acc', label: 'Accepted', align: 'right', cell: (l) => <span className="num">{formatNumber(l.acceptedQty)}</span> },
  { key: 'rate', label: 'Rate', align: 'right', cell: (l) => <span className="num">{money(l.rate)}</span> },
  { key: 'tax', label: 'GST', align: 'right', cell: (l) => <span className="num">{l.taxPct === null ? '—' : `${String(l.taxPct)}%`}</span> },
  { key: 'amount', label: 'Amount', align: 'right', cell: (l) => <span className="num font-semibold">{money(l.amount)}</span> },
];

const MATCHES: Column<MatchLine>[] = [
  { key: 'item', label: 'Item', cell: (m) => <span className="font-medium">{m.item}</span> },
  { key: 'po', label: 'PO qty', align: 'right', cell: (m) => <span className="num">{formatNumber(m.poQty)}</span> },
  { key: 'grn', label: 'GRN qty', align: 'right', cell: (m) => <span className="num">{m.grnQty === null ? '—' : formatNumber(m.grnQty)}</span> },
  { key: 'inv', label: 'Sent qty', align: 'right', cell: (m) => <span className="num">{m.invoiceQty === null ? '—' : formatNumber(m.invoiceQty)}</span> },
  { key: 'rate', label: 'Rate PO / invoice', align: 'right', cell: (m) => <span className="num text-xs">{`${money(m.poRate)} / ${money(m.invoiceRate)}`}</span> },
  { key: 'tol', label: 'Tolerance', align: 'right', cell: (m) => <span className="num">{`±${String(m.tolerancePct)}%`}</span> },
  {
    key: 'var',
    label: 'Variance',
    align: 'right',
    cell: (m) => <span className={m.state === 'VARIANCE' ? 'num font-semibold text-danger' : 'num'}>{money(m.variance)}</span>,
  },
  { key: 'state', label: 'Result', cell: (m) => <Pill tone={MATCH[m.state].tone}>{MATCH[m.state].label}</Pill> },
];

const SENT: Record<PoDispatch['status'], { label: string; tone: StatTone }> = {
  PENDING: { label: 'Sending to warehouse', tone: 'warning' },
  SENT: { label: 'With the warehouse', tone: 'success' },
  FAILED: { label: 'Refused', tone: 'danger' },
};
const DISPATCHES: Column<PoDispatch>[] = [
  { key: 'no', label: 'Dispatch', cell: (d) => <span className="font-mono text-[13px] font-semibold">{d.dispatchNo}</span> },
  { key: 'veh', label: 'Vehicle', cell: (d) => <span className="font-mono text-xs">{d.vehicleNo}</span> },
  { key: 'units', label: 'Units', align: 'right', cell: (d) => <span className="num">{formatNumber(d.units)}</span> },
  { key: 'value', label: 'Value', align: 'right', cell: (d) => <span className="num">{money(d.value)}</span> },
  { key: 'eta', label: 'ETA', cell: (d) => formatDateTime(d.etaAt) },
  {
    key: 'status',
    label: 'Status',
    minWidth: 160,
    cell: (d) => (
      <span>
        <Pill tone={SENT[d.status].tone}>{SENT[d.status].label}</Pill>
        {d.problem !== null && <span className="block text-xs text-danger">{d.problem}</span>}
      </span>
    ),
  },
];

const DOC_STATE: Record<PoDocument['status'], { label: string; tone: StatTone }> = {
  MISSING: { label: 'Missing', tone: 'muted' },
  UPLOADED: { label: 'Uploaded', tone: 'info' },
  ACCEPTED: { label: 'Accepted', tone: 'success' },
  REJECTED: { label: 'Rejected', tone: 'danger' },
};

/** API #66 file route: streamed by the backend after the vendor check (no bare storage URL). */
function downloadPaper(poId: string, doc: PoDocument) {
  if (doc.documentId === null) return;
  void api
    .aux<Blob>('getVendorPurchaseOrdersByIdDocumentsByDocIdFile', { params: { id: poId, docId: doc.documentId } })
    .then((r) => saveBlob(r.data, r.fileName ?? doc.fileName ?? `${doc.type.toLowerCase()}.pdf`))
    .catch((e: unknown) => toast.error(errorMessage(e)));
}

function DocumentLine({ poId, doc, onDone }: { poId: string; doc: PoDocument; onDone: () => void }) {
  const upload = useVendorAction('postVendorPurchaseOrdersByIdDocuments');
  const [uploading, setUploading] = useState(false);
  const [docNo, setDocNo] = useState(doc.docNo ?? '');
  const [amount, setAmount] = useState(doc.amount ?? '');
  const [validUntil, setValidUntil] = useState(doc.validUntil ?? '');
  const proforma = doc.type === 'PROFORMA';
  const eway = doc.type === 'EWAY_BILL';
  const filled = (!proforma && !eway) || (docNo.trim() !== '' && (proforma ? /^\d+(\.\d{1,2})?$/.test(amount.trim()) : validUntil !== ''));
  // API #65: the file goes to POST /v1/upload?purpose=vendor_document first; the paper carries its receipt.
  const send = async (file: File) => {
    setUploading(true);
    try {
      const { receipt } = await uploadDocument(file, 'vendor_document');
      await upload.run({
        params: { id: poId },
        body: {
          type: doc.type,
          receipt,
          docNo: docNo.trim() === '' ? null : docNo.trim(),
          amount: proforma ? Number(amount.trim()) : null,
          validUntil: eway ? validUntil : null,
        },
      });
      upload.reset();
      onDone();
    } finally {
      setUploading(false);
    }
  };
  return (
    <li className="space-y-2 py-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 font-medium">
            {doc.label} <Pill tone={DOC_STATE[doc.status].tone}>{DOC_STATE[doc.status].label}</Pill>
            {doc.required === false && doc.status === 'MISSING' && <span className="text-xs font-normal text-muted-foreground">Not needed for this dispatch</span>}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {doc.fileName ?? 'PDF, JPG or PNG'}
            {doc.docNo !== null && ` · No. ${doc.docNo}`}
            {doc.amount !== null && ` · ${money(doc.amount)}`}
            {doc.validUntil !== null && ` · valid to ${formatDate(doc.validUntil)}`}
            {doc.uploadedAt !== null && ` · ${formatDateTime(doc.uploadedAt)}`}
          </p>
          {doc.reason !== null && <p className="text-xs text-danger">{doc.reason}</p>}
        </div>
        <div className="flex gap-2">
          {doc.documentId !== null && (
            <Button size="sm" variant="ghost" aria-label={`Download ${doc.label}`} onClick={() => downloadPaper(poId, doc)}>
              <Download />
            </Button>
          )}
          {doc.status !== 'ACCEPTED' && (
            <FilePickButton
              action={{ ...upload, busy: upload.busy || uploading }}
              size="sm"
              variant={doc.status === 'MISSING' ? 'primary' : 'outline'}
              accept={DOC_ACCEPT}
              disabled={!filled}
              title={filled ? undefined : proforma ? 'Enter the proforma number and total first' : 'Enter the e-way bill number and valid-to date first'}
              onFile={(file) => void send(file).catch((e: unknown) => toast.error(errorMessage(e)))}
            >
              <Upload /> {doc.status === 'MISSING' ? 'Upload' : 'Replace'}
            </FilePickButton>
          )}
        </div>
      </div>
      {doc.status !== 'ACCEPTED' && (proforma || eway) && (
        <div className="flex flex-wrap gap-2">
          <Input aria-label={`${doc.label} number`} placeholder={proforma ? 'Proforma number' : 'E-way bill number'} value={docNo} onChange={(e) => setDocNo(e.target.value)} maxLength={40} className="h-9 w-44 font-mono" />
          {proforma ? (
            <Input aria-label="Proforma total incl. GST (₹)" placeholder="Total incl. GST (₹)" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className="h-9 w-44 text-right" />
          ) : (
            <Input aria-label="E-way bill valid to" type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className="h-9 w-44" />
          )}
        </div>
      )}
    </li>
  );
}

function DispatchForm({ id, p, papersIn, onDone }: { id: string; p: PoDetail; papersIn: boolean; onDone: () => void }) {
  const dispatch = useVendorAction('postVendorPurchaseOrdersByIdDispatch');
  const open = p.lines.filter((l) => l.remainingQty > 0);
  const [f, setF] = useState({ vehicle: '', driver: '', mobile: '', logger: '', eta: '' });
  const [qty, setQty] = useState<Record<string, number>>(() => Object.fromEntries(open.map((l) => [l.variantId, l.remainingQty])));
  const coldChain = p.coldChain !== null;
  const picked = open.filter((l) => (qty[l.variantId] ?? 0) > 0);
  const partial = open.some((l) => (qty[l.variantId] ?? 0) !== l.remainingQty);
  const formOk = /^[A-Za-z0-9 -]{4,16}$/.test(f.vehicle.trim()) && f.driver.trim().length >= 2 && isMobile(f.mobile) && (!coldChain || f.logger.trim() !== '') && picked.length > 0;

  if (!OPEN.includes(p.status)) return <p className="text-sm text-muted-foreground">Dispatch opens once FarmX approves the PO.</p>;
  if (open.length === 0) return <p className="text-sm text-muted-foreground">Everything on this PO has been sent.</p>;
  if (!papersIn)
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Lock className="size-4" /> Upload every needed paper first.
      </p>
    );
  return (
    <div className="space-y-4">
      <div className="form-grid">
        <FormField id="veh" label="Vehicle number" required>
          <Input id="veh" value={f.vehicle} onChange={(e) => setF({ ...f, vehicle: e.target.value.toUpperCase() })} className="font-mono uppercase" />
        </FormField>
        <FormField id="drv" label="Driver name" required>
          <Input id="drv" value={f.driver} onChange={(e) => setF({ ...f, driver: e.target.value })} />
        </FormField>
        <FormField id="drvm" label="Driver mobile" required>
          <Input id="drvm" inputMode="tel" value={f.mobile} onChange={(e) => setF({ ...f, mobile: e.target.value })} />
        </FormField>
        <FormField id="log" label="Temperature logger ID" required={coldChain} help={coldChain ? `Cold chain: ${p.coldChain ?? ''}` : 'Only for cold-chain goods'}>
          <Input id="log" value={f.logger} onChange={(e) => setF({ ...f, logger: e.target.value })} className="font-mono" />
        </FormField>
        <FormField id="eta" label="Expected arrival" help="Leave empty for 24 hours from now">
          <Input id="eta" type="datetime-local" value={f.eta} onChange={(e) => setF({ ...f, eta: e.target.value })} />
        </FormField>
      </div>
      <ul className="divide-y rounded-xl border">
        {open.map((l) => (
          <li key={l.variantId} className="flex items-center gap-3 px-3 py-2 text-sm">
            <span className="min-w-0 flex-1 truncate">{l.item}</span>
            <span className="text-xs text-muted-foreground">{`${formatNumber(l.remainingQty)} open`}</span>
            <input
              type="number"
              min={0}
              max={l.remainingQty}
              step={1}
              aria-label={`Units of ${l.item} in this dispatch`}
              value={qty[l.variantId] ?? 0}
              onChange={(e) => setQty({ ...qty, [l.variantId]: Math.min(l.remainingQty, Math.max(0, Math.floor(Number(e.target.value) || 0))) })}
              className="field-input h-9 w-24 text-right"
            />
          </li>
        ))}
      </ul>
      <ActionButton
        action={dispatch}
        disabled={!formOk}
        onClick={() =>
          void dispatch
            .run({
              params: { id },
              body: {
                vehicleNo: f.vehicle.trim(),
                driverName: f.driver.trim(),
                driverMobile: f.mobile.trim(),
                loggerId: f.logger.trim() === '' ? null : f.logger.trim(),
                ...(f.eta === '' ? {} : { etaAt: new Date(f.eta).toISOString() }),
                // Omitted = everything still open; sent only for a part load.
                ...(partial ? { lines: picked.map((l) => ({ variantId: l.variantId, qty: qty[l.variantId] ?? 0 })) } : {}),
              },
            })
            .then(() => {
              dispatch.reset();
              toast.success('Dispatch sent to the warehouse');
              onDone();
            })
            .catch((e: unknown) => toast.error(errorMessage(e)))
        }
      >
        <Truck /> Record dispatch
      </ActionButton>
    </div>
  );
}

/** @screen V-06b PO detail (Design Book p10): header and lines, papers, dispatches, three-way match. */
export function PoDetailPage() {
  const { id = '' } = useParams();
  const po = useVendorQuery<PoDetail>('getVendorPurchaseOrdersById', { params: { id } });
  const docs = useVendorQuery<PoDocuments>('getVendorPurchaseOrdersByIdDocuments', { params: { id } });
  const match = useVendorQuery<MatchResult>('getVendorPurchaseOrdersByIdThreeWayMatch', { params: { id } });
  const p = po.data;
  const refresh = () => {
    void po.refetch();
    void docs.refetch();
  };

  return (
    <div className="space-y-5">
      <PageHeader
        crumbs={
          <Link to="/purchasing?tab=orders" className="inline-flex items-center gap-1 hover:text-primary">
            <ArrowLeft className="size-4" /> Purchase orders
          </Link>
        }
        title={p === undefined ? 'Purchase order' : `PO ${p.number}`}
        description={
          p === undefined ? undefined : `${p.node ?? 'Node to be confirmed'} · deliver by ${p.deliveryTo === null ? '—' : formatDate(p.deliveryTo)}${p.deliveryFrom === null ? '' : ` · approved ${formatDateTime(p.deliveryFrom)}`}`
        }
        actions={p !== undefined && <Pill tone={PO[p.status].tone}>{PO[p.status].label}</Pill>}
      />
      <PendingBanner screen={screenOf(SCREEN)} />

      <Section screen={SCREEN} title="Header and lines" label="Order" state={po} bodyClassName="px-0 py-0 sm:px-0">
        {(d) => (
          <div>
            <dl className="grid gap-3 px-4 py-4 text-sm sm:grid-cols-2 sm:px-5 xl:grid-cols-4">
              <div>
                <dt className="text-xs text-muted-foreground">Node</dt>
                <dd className="font-medium">{d.node ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Cold chain</dt>
                <dd className="font-medium">{d.coldChain ?? 'Not needed'}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Approver</dt>
                <dd className="font-medium">{d.approver ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Next step</dt>
                <dd className="font-medium">{d.nextBlocker ?? '—'}</dd>
              </div>
            </dl>
            {d.note !== null && <p className="mx-4 mb-4 rounded-xl bg-warning/10 px-3 py-2 text-sm text-warning sm:mx-5">FarmX: {d.note}</p>}
            <div className="border-t">
              <DataTable columns={LINES} rows={d.lines} rowKey={(l) => l.lineId} empty={<EmptyState compact title="No lines" />} />
            </div>
          </div>
        )}
      </Section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Section screen={SCREEN} title="Document checklist" label="Papers" hint={docs.data?.hint ?? 'Dispatch opens when every needed paper is in'} state={docs}>
          {(list) => (
            <ul className="-my-3 divide-y">
              {list.items.map((d) => (
                <DocumentLine key={`${d.type}:${d.documentId ?? ''}`} poId={id} doc={d} onDone={refresh} />
              ))}
            </ul>
          )}
        </Section>

        <Section screen={SCREEN} title="Dispatch form" label="Dispatch" state={po}>
          {(d) => <DispatchForm key={d.dispatches.length} id={id} p={d} papersIn={docs.data?.complete === true} onDone={refresh} />}
        </Section>
      </div>

      <Section screen={SCREEN} title="Dispatches" hint="Each dispatch reaches the gate as an ASN with its papers" state={po} bodyClassName="px-0 py-0 sm:px-0">
        {(d) => <DataTable columns={DISPATCHES} rows={d.dispatches} rowKey={(x) => x.dispatchId} empty={<EmptyState compact title="Nothing dispatched yet" />} />}
      </Section>

      <Section
        screen={SCREEN}
        title="Three-way match"
        hint={match.data === undefined ? 'PO vs goods received vs what you sent, per line' : `Proforma ${money(match.data.amounts.proforma)} vs expected ${money(match.data.amounts.expected)} · ${MATCH[match.data.amounts.state].label}`}
        state={match}
        bodyClassName="px-0 py-0 sm:px-0"
      >
        {(m) => <DataTable columns={MATCHES} rows={m.lines} rowKey={(x) => x.lineId} empty={<EmptyState compact title="Nothing to match until the goods are received" />} />}
      </Section>
    </div>
  );
}
