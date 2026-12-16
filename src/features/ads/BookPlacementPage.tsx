import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';

import { errorMessage } from '@/api/errors';
import { useVendorAction, useVendorQuery } from '@/api/vendor';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/states';
import { ActionButton } from '@/components/data/ActionButton';
import { Pill } from '@/components/data/Pill';
import { Section } from '@/components/data/Section';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { formatDate, formatInrShort, formatMoney, toNumber } from '@/lib/format';

import { BookingStepper } from './parts/BookingStepper';
import { PLACEMENT, stepUrl } from './parts/labels';
import { NoDraft } from './parts/NoDraft';
import { SeatCalendar } from './parts/SeatCalendar';
import { useDraft } from './parts/useDraft';
import type { Booking, FareQuote, Placement, PlacementCalendar, PlacementCode } from './types';

const SCREEN = 'V-16';
const monthOf = (d: Date) => `${String(d.getFullYear())}-${String(d.getMonth() + 1).padStart(2, '0')}`;
const shiftMonth = (month: string, by: number) => {
  const [y, m] = month.split('-').map(Number);
  return monthOf(new Date(y ?? 0, (m ?? 1) - 1 + by, 1));
};
const monthName = (month: string) => new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(new Date(`${month}-01T00:00:00`));
const SEASON = { NORMAL: 'normal', LEAN: 'lean season', PEAK: 'peak season' } as const;

/** @screen V-16 Book Ad Slot: placement and dates (Design Book p20): P1–P7 tiles, seat-map fares, fare breakdown, 15-minute hold. */
export function BookPlacementPage() {
  const navigate = useNavigate();
  const { bookingId, draft } = useDraft();
  const placements = useVendorQuery<Placement[]>('getVendorAdsPlacements');
  const [placementCode, setPlacementCode] = useState<PlacementCode | null>(null);
  const [dates, setDates] = useState<string[]>([]);
  const [month, setMonth] = useState(() => monthOf(new Date()));
  const [seeded, setSeeded] = useState(false);
  if (draft.data !== undefined && !seeded) {
    setSeeded(true);
    setPlacementCode(draft.data.placementCode);
    setDates(draft.data.days);
  }
  const calendar = useVendorQuery<PlacementCalendar>(
    'getVendorAdsPlacementsByIdCalendar',
    { params: { id: placementCode ?? '-' }, query: { month, bookingId } },
    placementCode !== null && bookingId !== null,
  );
  const quote = useVendorQuery<FareQuote>('postVendorAdsFareQuote', { body: { bookingId, placementCode, days: dates } }, placementCode !== null && dates.length > 0);
  const save = useVendorAction<Booking>('patchVendorAdsBookingsById');

  if (bookingId === null) return <NoDraft />;
  const picked = placements.data?.find((p) => p.code === placementCode);

  // Draft → hold → pay: seats are held at the end of the next step (an edit drops a hold).
  const next = async () => {
    try {
      await save.run({ params: { id: bookingId }, body: { expectedVersion: draft.data?.version, placementCode, days: dates } });
      save.reset();
      void navigate(stepUrl(2, bookingId));
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Book an ad slot" description="Pick where the ad shows and on which days; fares move with demand like seats" />
      <BookingStepper step={1} bookingId={bookingId} />

      <Section screen={SCREEN} title="Placement tiles P1-P7" label="Placement" state={placements}>
        {(list) => (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {list.map((p) => (
              <button
                key={p.code}
                type="button"
                aria-pressed={placementCode === p.code}
                disabled={p.status !== 'ACTIVE' || p.code === 'P7_MESSAGING'}
                title={p.statusReason ?? undefined}
                onClick={() => {
                  setPlacementCode(p.code);
                  setDates([]);
                }}
                className={cn('panel space-y-2 p-4 text-left transition-shadow hover:ring-1 hover:ring-primary/40 disabled:opacity-60', placementCode === p.code && 'ring-2 ring-primary')}
              >
                <p className="flex items-center gap-2">
                  <Pill tone="primary">{p.code.slice(0, 2)}</Pill>
                  <span className="font-display font-semibold">{p.name}</span>
                </p>
                <p className="text-xs text-muted-foreground">{p.status === 'ACTIVE' ? p.description : (p.statusReason ?? 'Not on sale now')}</p>
                <p className="text-xs">
                  {p.capacityPerDay === null ? '' : `${String(p.capacityPerDay)} seats a day · `}
                  {p.formats.join(', ')}
                </p>
                {p.baseFare !== null && <p className="num text-sm font-semibold">from {formatInrShort(toNumber(p.baseFare))} / day</p>}
              </button>
            ))}
          </div>
        )}
      </Section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Section
          screen={SCREEN}
          title="Seat-map calendar"
          label={picked === undefined ? 'Days' : `Days · ${PLACEMENT[picked.code]}`}
          state={calendar}
          idle={placementCode === null && 'Pick a placement first'}
          actions={
            <span className="inline-flex items-center gap-1">
              <Button size="icon-sm" variant="ghost" aria-label="Previous month" disabled={month <= monthOf(new Date())} onClick={() => setMonth((m) => shiftMonth(m, -1))}>
                <ChevronLeft />
              </Button>
              <span className="w-36 text-center text-sm font-medium">{monthName(month)}</span>
              <Button size="icon-sm" variant="ghost" aria-label="Next month" onClick={() => setMonth((m) => shiftMonth(m, 1))}>
                <ChevronRight />
              </Button>
            </span>
          }
        >
          {(cal) => <SeatCalendar month={month} days={cal.days} selected={dates} onToggle={(d) => setDates((s) => (s.includes(d) ? s.filter((v) => v !== d) : [...s, d].sort()))} />}
        </Section>

        <div className="space-y-5">
          <Section screen={SCREEN} title="Fare breakdown" label="Fare" hint="Reach, season, seats left and days ahead set each day's fare" state={quote} idle={dates.length === 0 && 'Pick days on the calendar'}>
            {(fq) => (
              <div className="space-y-3 text-sm">
                {fq.fullDays.length > 0 && (
                  <p className="rounded-lg bg-danger/10 px-2.5 py-1.5 text-xs text-danger">Full now: {fq.fullDays.map((d) => formatDate(d)).join(', ')}. Pick other days.</p>
                )}
                <ul className="max-h-64 space-y-1.5 overflow-y-auto">
                  {fq.days.map((l) => (
                    <li key={l.day} className="rounded-lg bg-surface-muted/60 px-2.5 py-1.5">
                      <p className="flex justify-between font-medium">
                        <span>{formatDate(l.day)}</span>
                        <span className="num">{formatMoney(toNumber(l.fare))}</span>
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {SEASON[l.season]} · {l.leadDays} days ahead{l.lastMinute ? ' · last minute' : ''}
                        {toNumber(l.launchDiscount) > 0 && <span className="ml-1 font-semibold text-success">launch −{formatMoney(toNumber(l.launchDiscount))}</span>}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Section>
          <Section screen={SCREEN} title="Selection summary and hold" label="Your selection" state={quote} idle={dates.length === 0 && 'No days picked yet'}>
            {(fq) => (
              <div className="space-y-3">
                <p className="flex items-baseline justify-between">
                  <span className="text-sm text-muted-foreground">{dates.length} slot-days</span>
                  <span className="num font-display text-2xl font-bold">{formatMoney(toNumber(fq.money.total))}</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  With GST {formatMoney(toNumber(fq.money.cgst) + toNumber(fq.money.sgst) + toNumber(fq.money.igst))}. Seats are held for 15 minutes once you pick the creative.
                </p>
                <ActionButton action={save} className="w-full" disabled={dates.length === 0 || fq.fullDays.length > 0} onClick={() => void next()}>
                  Creative and destination <ArrowRight />
                </ActionButton>
              </div>
            )}
          </Section>
        </div>
      </div>
      {placements.data?.length === 0 && <EmptyState title="No placements on sale" />}
    </div>
  );
}
