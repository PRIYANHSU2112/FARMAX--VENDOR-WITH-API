import { CalendarPlus, FileText, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { toast } from 'sonner';

import { errorMessage } from '@/api/errors';
import { useVendorAction, useVendorList, useVendorQuery } from '@/api/vendor';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/states';
import { ActionButton } from '@/components/data/ActionButton';
import { type Column } from '@/components/data/DataTable';
import { DownloadButton } from '@/components/data/DownloadButton';
import { ListPanel } from '@/components/data/ListPanel';
import { Pill } from '@/components/data/Pill';
import { FilterSelect } from '@/components/data/SearchBox';
import { Section } from '@/components/data/Section';
import { StatTiles } from '@/components/data/StatTiles';
import { Timeline } from '@/components/data/Timeline';
import { Button } from '@/components/ui/button';
import { formatDate, formatMoney, formatNumber, toNumber } from '@/lib/format';

import { AdsTabs } from './parts/AdsTabs';
import { CancelBooking, ChangeDates } from './parts/BookingChanges';
import { BOOKING, OPEN, PLACEMENT } from './parts/labels';
import type { AdsOverview, Booking, BookingDetail, BookingStatus, PlacementCode } from './types';

const SCREEN = 'V-18';
const money = (v: string | number) => formatMoney(toNumber(v), true);
/** The suggested fix of the latest return (newest timeline row last). */
const suggested = (d: BookingDetail) => [...d.timeline].reverse().find((t) => t.toStatus === 'RETURNED')?.suggestedText ?? null;
const NEXT: Partial<Record<BookingStatus, string>> = {
  DRAFT: 'Finish the booking and pay',
  HELD: 'Pay before the hold ends',
  PENDING_AUTHORIZATION: 'FarmX authorizes the booking',
  PENDING_VALIDATION: 'FarmX checks the creative',
  PENDING_CLINICAL: 'Clinical lead checks the claim',
  RETURNED: 'Fix the creative and resubmit',
  SCHEDULED: 'Goes live on the first day',
  PAUSED: 'Paused: see the reason',
};

const COLUMNS: Column<Booking>[] = [
  { key: 'no', label: 'Booking', cell: (r) => <span className="font-mono text-[13px] font-semibold">{r.bookingNo}</span> },
  { key: 'placement', label: 'Placement', cell: (r) => PLACEMENT[r.placementCode] },
  {
    key: 'dates',
    label: 'Dates',
    cell: (r) =>
      r.startDate === null ? (
        '—'
      ) : (
        <span>
          {formatDate(r.startDate)} – {formatDate(r.endDate ?? r.startDate)}
          <span className="block text-xs text-muted-foreground">{r.days.length} days</span>
        </span>
      ),
  },
  { key: 'status', label: 'Status', cell: (r) => <Pill tone={BOOKING[r.status].tone}>{BOOKING[r.status].label}</Pill> },
  { key: 'paid', label: 'Total', align: 'right', cell: (r) => <span className="num">{r.paidAt === null ? '—' : money(r.money.total)}</span> },
  { key: 'next', label: 'Next step', minWidth: 160, cell: (r) => <span className="text-xs">{r.statusReason ?? NEXT[r.status] ?? '—'}</span> },
];

/** @screen V-18 Bookings & status tracker (Design Book p21): every booking state, return reasons, refund, date change, GST invoice. */
export function BookingsPage() {
  const [params, setParams] = useSearchParams();
  const selected = params.get('booking');
  const [status, setStatus] = useState('');
  const [placement, setPlacement] = useState('');
  const overview = useVendorQuery<AdsOverview>('getVendorAdsOverview');
  const query = useMemo(
    () => ({ status: status === '' ? undefined : status, placementCode: placement === '' ? undefined : placement }),
    [status, placement],
  );
  const list = useVendorList<Booking>('getVendorAdsBookings', query);
  const detail = useVendorQuery<BookingDetail>('getVendorAdsBookingsById', { params: { id: selected ?? '-' } }, selected !== null);
  const resubmit = useVendorAction('postVendorAdsBookingsByIdResubmit');
  const done = () => {
    void detail.refetch();
    void list.refetch();
    void overview.refetch();
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Ad bookings"
        description="Every booking from authorization to the last live day"
        actions={
          <Button asChild>
            <Link to="/ads/book">
              <CalendarPlus /> Book an ad slot
            </Link>
          </Button>
        }
      />
      <AdsTabs active="bookings" />

      <Section screen={SCREEN} title="Ads overview" label="Overview" state={overview}>
        {(o) => (
          <StatTiles
            items={[
              { label: 'Ad spend this month', value: money(o.spend) },
              { label: 'Bookings', value: formatNumber(o.bookings.total), hint: `${String(o.bookings.inReview)} in review · ${String(o.bookings.returned)} returned` },
              { label: 'Live now', value: formatNumber(o.bookings.live), tone: o.bookings.live > 0 ? 'success' : 'muted' },
              {
                label: 'Ad wallet',
                value: money(toNumber(o.wallet.cash) + toNumber(o.wallet.bonus)),
                hint: (
                  <Link to="/ads/wallet" className="text-primary hover:underline">
                    {o.runwayDays === null ? 'Top up' : `About ${String(o.runwayDays)} days left · top up`}
                  </Link>
                ),
              },
            ]}
          />
        )}
      </Section>

      <ListPanel
        screen={SCREEN}
        title="Bookings table"
        label="Bookings"
        source={list}
        columns={COLUMNS}
        rowKey={(r) => r.id}
        onOpen={(r) => setParams({ booking: r.id }, { replace: true })}
        toolbar={
          <>
            <FilterSelect
              label="Status"
              value={status}
              onChange={setStatus}
              disabled={list.pending}
              options={[{ value: '', label: 'All statuses' }, ...Object.entries(BOOKING).map(([value, s]) => ({ value, label: s.label }))]}
            />
            <FilterSelect
              label="Placement"
              value={placement}
              onChange={setPlacement}
              disabled={list.pending}
              options={[{ value: '', label: 'All placements' }, ...(Object.keys(PLACEMENT) as PlacementCode[]).map((c) => ({ value: c, label: PLACEMENT[c] }))]}
            />
          </>
        }
        empty={<EmptyState compact title="No bookings match" text="Change the filters, or book a new slot." />}
      />

      {(detail.pending || selected !== null) && (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
          <Section screen={SCREEN} title="Status timeline" label={detail.data === undefined ? 'Status' : `Status · ${detail.data.bookingNo}`} state={detail}>
            {(d) => (
              <div className="space-y-4">
                {d.status === 'RETURNED' && (
                  <div className="space-y-2 rounded-xl border border-danger/40 bg-danger/5 p-3 text-sm">
                    <p className="font-medium text-danger">
                      Returned{d.statusReason === null ? '' : `: ${d.statusReason}`}
                      {d.review.returnCodes.length > 0 && <span className="ml-1 font-mono text-xs">({d.review.returnCodes.join(', ')})</span>}
                    </p>
                    {suggested(d) !== null && <p className="text-muted-foreground">Suggested: {suggested(d)}</p>}
                    <p className="text-muted-foreground">Fix the creative, pass the checks, then send the booking back for validation.</p>
                    <div className="flex flex-wrap gap-2">
                      {d.creativeId !== null && (
                        <Button asChild size="sm" variant="outline">
                          <Link to={`/ads/studio?creative=${encodeURIComponent(d.creativeId)}`}>Open the creative</Link>
                        </Button>
                      )}
                      <ActionButton
                        action={resubmit}
                        size="sm"
                        onClick={() =>
                          void resubmit
                            .run({ params: { id: d.id }, body: {} })
                            .then(() => {
                              resubmit.reset();
                              toast.success('Sent back for validation');
                              done();
                            })
                            .catch((e: unknown) => toast.error(errorMessage(e)))
                        }
                      >
                        <RotateCcw /> Resubmit
                      </ActionButton>
                    </div>
                  </div>
                )}
                {d.timeline.length === 0 ? (
                  <EmptyState compact title="No status changes yet" />
                ) : (
                  <Timeline
                    items={d.timeline.map((t) => ({
                      key: t.id,
                      at: t.at,
                      title: BOOKING[t.toStatus].label,
                      text: [t.note, t.codes.length > 0 ? t.codes.join(', ') : null].filter((v) => v !== null).join(' · '),
                      tone: BOOKING[t.toStatus].tone,
                    }))}
                  />
                )}
              </div>
            )}
          </Section>

          <div className="space-y-5">
            <Section screen={SCREEN} title="Cancellation policy" label="Cancel or change" state={detail}>
              {(d) =>
                !OPEN.includes(d.status) ? (
                  <p className="text-sm text-muted-foreground">{BOOKING[d.status].label}: this booking can no longer be changed.</p>
                ) : (
                  <div className="space-y-3 text-sm">
                    <p className="text-muted-foreground">You see the refund before you confirm. Dates can move until 7 days before the start; the fare difference applies.</p>
                    <div className="flex flex-wrap gap-2">
                      <CancelBooking booking={d} onDone={done} />
                      <ChangeDates booking={d} onDone={done} />
                    </div>
                    {d.serving.dateChangeUsed && <p className="text-xs text-muted-foreground">The free date change of this booking is used.</p>}
                  </div>
                )
              }
            </Section>
            <Section screen={SCREEN} title="Invoice" label="GST invoice and credit notes" state={detail}>
              {(d) =>
                d.documents.length === 0 ? (
                  <p className="text-sm text-muted-foreground">The ad GST invoice appears once the payment is captured.</p>
                ) : (
                  <div className="space-y-2">
                    {d.documents.map((doc) => (
                      <DownloadButton key={doc.id} op="getVendorAdsInvoicesById" input={{ params: { id: doc.id } }} name={`farmx-${doc.number}.pdf`} variant="outline">
                        <FileText /> {doc.kind === 'INVOICE' ? 'Invoice' : 'Credit note'} {doc.number} · {money(doc.total)}
                      </DownloadButton>
                    ))}
                  </div>
                )
              }
            </Section>
          </div>
        </div>
      )}
    </div>
  );
}
