import { Check, ImageOff, Timer } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';

import { errorMessage } from '@/api/errors';
import { useVendorAction, useVendorList, useVendorQuery } from '@/api/vendor';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/states';
import { ActionButton } from '@/components/data/ActionButton';
import { Countdown } from '@/components/data/Countdown';
import { Section } from '@/components/data/Section';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

import { BookingStepper } from './parts/BookingStepper';
import { DESTINATION, stepUrl } from './parts/labels';
import { NoDraft } from './parts/NoDraft';
import { Renditions } from './parts/Renditions';
import { useDraft } from './parts/useDraft';
import type { Booking, Creative, Destination, DestinationKey } from './types';

const SCREEN = 'V-17a';

/** @screen V-17a Book Ad Slot: creative and destination (Design Book p21). */
export function BookCreativePage() {
  const navigate = useNavigate();
  const { bookingId, draft } = useDraft();
  const d = draft.data;
  const creatives = useVendorList<Creative>('getVendorCreatives', {}, 50);
  const destinations = useVendorQuery<Destination[]>('getVendorAdsBookingsByIdDestinations', { params: { id: bookingId ?? '-' } }, bookingId !== null);
  const [creativeId, setCreativeId] = useState<string | null>(null);
  const [destination, setDestination] = useState<DestinationKey | null>(null);
  const [seeded, setSeeded] = useState(false);
  if (d !== undefined && destinations.data !== undefined && !seeded) {
    setSeeded(true);
    setCreativeId(d.creativeId);
    setDestination(destinations.data.find((x) => x.selected)?.destination ?? d.destination);
  }
  const attach = useVendorAction<Booking>('putVendorAdsBookingsByIdCreative');
  const hold = useVendorAction<Booking>('postVendorAdsBookingsByIdHold');

  if (bookingId === null) return <NoDraft />;
  const ready = creatives.rows.filter((c) => c.status === 'READY');
  const picked = ready.find((c) => c.id === creativeId);
  const canGo = picked !== undefined && destination !== null;
  const holdSeats = async () => {
    try {
      // Draft → hold → pay: an edit of a held booking gives its seats back, so the hold comes last.
      const saved = await attach.run({ params: { id: bookingId }, body: { expectedVersion: d?.version, creativeId, destination } });
      attach.reset();
      await hold.run({ params: { id: saved.id } });
      hold.reset();
      void navigate(stepUrl(3, bookingId));
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Book an ad slot" description="Choose the picture farmers see and where a tap takes them" />
      <BookingStepper step={2} bookingId={bookingId} />
      {d?.status === 'HELD' && (
        <p className="rounded-xl bg-warning/10 px-3 py-2 text-sm text-warning">
          {/* @part Hold countdown */}
          Your seats are held{d.holdExpiresAt !== null && (<> for <Countdown to={d.holdExpiresAt} warn={5} danger={2} /></>)}. Changing the creative or destination gives them back; they are held again when you continue.
        </p>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Section screen={SCREEN} title="Creative picker" label="Creative" hint="Creatives that passed the checks in the Studio" state={{ ...creatives, data: creatives.isLoading ? undefined : ready }}>
          {(rows) =>
            rows.length === 0 ? (
              <EmptyState
                compact
                title="No creatives ready"
                text="Make one in the Creative Studio (from a template or a ready banner) and run the checks."
                action={
                  <Button asChild size="sm" variant="outline">
                    <Link to="/ads/studio">Open the Studio</Link>
                  </Button>
                }
              />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
                {rows.map((c) => {
                  const thumb = (d === undefined ? undefined : c.renditions[d.placementCode]) ?? Object.values(c.renditions)[0];
                  return (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={creativeId === c.id}
                      onClick={() => setCreativeId(c.id)}
                      className={cn('overflow-hidden rounded-xl border text-left transition-shadow hover:ring-1 hover:ring-primary/40', creativeId === c.id && 'ring-2 ring-primary')}
                    >
                      <span className="relative block aspect-[1.91/1] bg-surface-muted">
                        {thumb === undefined ? (
                          <span className="absolute inset-0 grid place-items-center p-3 text-center text-sm font-semibold">{c.layers.headline}</span>
                        ) : (
                          <img src={thumb.url} alt="" className="size-full object-cover" loading="lazy" />
                        )}
                        {thumb === undefined && c.source === 'UPLOAD' && <ImageOff className="absolute top-2 left-2 size-4 text-muted-foreground" />}
                        {creativeId === c.id && <Check className="absolute top-2 right-2 size-5 rounded-full bg-primary p-0.5 text-primary-foreground" />}
                      </span>
                      <span className="block px-3 py-2 text-sm font-medium">{c.name}</span>
                    </button>
                  );
                })}
              </div>
            )
          }
        </Section>

        <div className="space-y-5">
          <Section
            screen={SCREEN}
            title="Preview with Sponsored tag"
            label="Preview"
            state={{ data: picked, pending: false, error: null, refetch: () => undefined }}
            idle={picked === undefined && 'Pick a creative'}
          >
            {(c) => <Renditions creative={c} only={d?.placementCode ?? null} />}
          </Section>

          <Section screen={SCREEN} title="Click destination" label="Where a tap goes" state={destinations}>
            {(list) => (
              <div className="space-y-2">
                {list.map((x) => (
                  <label key={x.destination} className={cn('flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-sm', destination === x.destination && 'border-primary bg-primary-soft/50', !x.available && 'opacity-55')}>
                    <input type="radio" name="destination" checked={destination === x.destination} disabled={!x.available} onChange={() => setDestination(x.destination)} className="mt-0.5 accent-[var(--primary)]" />
                    <span>
                      <span className="font-medium">{DESTINATION[x.destination]}</span>
                      {(x.reason ?? x.needs) !== null && <span className="block text-xs text-muted-foreground">{x.reason ?? x.needs}</span>}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </Section>

        </div>
      </div>

      <div className="flex justify-end">
        <ActionButton
          action={{ pending: false, busy: attach.busy || hold.busy, op: attach.op }}
          disabled={!canGo}
          onClick={() => void holdSeats()}
        >
          <Timer /> Hold seats for 15 minutes and pay
        </ActionButton>
      </div>
    </div>
  );
}
