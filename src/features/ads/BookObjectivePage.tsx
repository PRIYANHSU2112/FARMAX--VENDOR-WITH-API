import { ArrowRight, Check, Lock, Trash2, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';

import { api } from '@/api/client';
import { errorMessage } from '@/api/errors';
import { useVendorAction, useVendorQuery } from '@/api/vendor';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/states';
import { ActionButton } from '@/components/data/ActionButton';
import { SearchBox } from '@/components/data/SearchBox';
import { Section } from '@/components/data/Section';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';
import { formatInrShort, formatNumber, toNumber } from '@/lib/format';
import { useDebounced } from '@/lib/useDebounced';
import { useQuery } from '@tanstack/react-query';

import { BookingStepper } from './parts/BookingStepper';
import { AGE, DESTINATION, OBJECTIVE, PLACEMENT, PRODUCTION, stepUrl } from './parts/labels';
import type { AgeBand, Audience, AudienceEstimate, Booking, BookingDetail, EligibleProduct, Objective, ObjectiveKey, ProductionType, Territory } from './types';

const SCREEN = 'V-15';
const EMPTY: Audience = { territoryCodes: [], mandalKeys: [], pinCodes: [], ageBands: [], productionTypes: [], includeB2c: false };

const chip = (on: boolean) => cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors', on ? 'border-primary bg-primary-soft font-medium text-primary' : 'hover:bg-surface-muted');
const toggle = <T,>(list: readonly T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

/** @screen V-15 Book Ad Slot: objective, product or brand, and audience (Design Book p19). */
export function BookObjectivePage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const bookingId = params.get('booking');
  const draft = useVendorQuery<BookingDetail>('getVendorAdsBookingsById', { params: { id: bookingId ?? '-' } }, bookingId !== null);
  const objectives = useVendorQuery<Objective[]>('getVendorAdsObjectives');
  const products = useVendorQuery<EligibleProduct[]>('getVendorAdsEligibleProducts', { query: { limit: 100 } });
  const territories = useQuery({
    queryKey: ['getVendorAdsTerritories'],
    queryFn: async ({ signal }) => (await api.aux<Territory[]>('getVendorAdsTerritories', { signal })).data,
    staleTime: 10 * 60_000,
  });
  const create = useVendorAction<Booking>('postVendorAdsBookings');
  const save = useVendorAction<Booking>('patchVendorAdsBookingsById');
  const discard = useVendorAction('deleteVendorAdsBookingsById');

  const [objective, setObjective] = useState<ObjectiveKey | null>(null);
  const [productId, setProductId] = useState<string | null>(null);
  const [variantId, setVariantId] = useState<string | null>(null);
  const [brandId, setBrandId] = useState<string | null>(null);
  const [campaignName, setCampaignName] = useState('');
  const [audience, setAudience] = useState<Audience>(EMPTY);
  const [place, setPlace] = useState('');
  const [asking, setAsking] = useState(false);
  // A resumed draft fills the choices once.
  const [seeded, setSeeded] = useState(false);
  if (draft.data !== undefined && !seeded) {
    const d = draft.data;
    setSeeded(true);
    setObjective(d.objective);
    setProductId(d.productId);
    setVariantId(d.variantId);
    setBrandId(d.brandId);
    const { farms: _farms, seatMandals: _seats, ...picked } = d.audience;
    setAudience(picked);
  }

  const needsProduct = objective === 'PRODUCT_PROMOTION';
  const brands = useMemo(() => {
    const seen = new Map<string, string>();
    for (const p of products.data ?? []) seen.set(p.brand.id, p.brand.name);
    return [...seen].map(([id, name]) => ({ id, name }));
  }, [products.data]);
  const product = products.data?.find((p) => p.id === productId);

  const reachInput = useDebounced(audience, 500);
  const reachBody = { ...reachInput, ...(productId === null ? {} : { productId }), ...(variantId === null ? {} : { variantId }) };
  const reachable = reachInput.territoryCodes.length + reachInput.mandalKeys.length + reachInput.pinCodes.length > 0;
  const estimate = useVendorQuery<AudienceEstimate>('postVendorAdsAudienceEstimate', { body: reachBody }, reachable);
  const e = estimate.data;
  const target = needsProduct ? productId !== null && variantId !== null : brandId !== null;
  const ready =
    objective !== null && target && (bookingId !== null || campaignName.trim().length >= 2) && reachable && e?.bookable === true;
  const fail = (err: unknown) => toast.error(errorMessage(err));
  const q = place.trim().toLowerCase();

  const next = async () => {
    if (objective === null) return;
    const pick = needsProduct ? { productId, variantId } : { brandId };
    try {
      let b: Booking;
      if (bookingId === null) {
        const made = await create.run({ body: { objective, campaignName: campaignName.trim(), ...pick } });
        b = await save.run({ params: { id: made.id }, body: { expectedVersion: made.version, audience } });
      } else {
        b = await save.run({ params: { id: bookingId }, body: { expectedVersion: draft.data?.version, ...pick, audience } });
      }
      create.reset();
      save.reset();
      void navigate(stepUrl(1, b.id));
    } catch (err) {
      fail(err);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Book an ad slot" description="Reach farms that need your products: pick the goal and the audience first" />
      <BookingStepper step={0} bookingId={bookingId} />

      <Section screen={SCREEN} title="Objective cards" label="1 · What is the ad for?" state={objectives}>
        {(list) => (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {list.map((o) => {
              const locked = !o.available || (bookingId !== null && objective !== o.objective);
              return (
                <button
                  key={o.objective}
                  type="button"
                  aria-pressed={objective === o.objective}
                  disabled={locked}
                  onClick={() => setObjective(o.objective)}
                  title={o.reason ?? undefined}
                  className={cn('panel space-y-2 p-4 text-left transition-shadow hover:ring-1 hover:ring-primary/40 disabled:opacity-60', objective === o.objective && 'ring-2 ring-primary')}
                >
                  <p className="flex items-center justify-between font-display font-semibold">
                    {OBJECTIVE[o.objective].label} {objective === o.objective && <Check className="size-4 text-primary" />}
                  </p>
                  <p className="text-xs text-muted-foreground">{o.available ? OBJECTIVE[o.objective].description : o.reason}</p>
                  <p className="text-[11px] text-muted-foreground">Opens: {o.destinations.map((d) => DESTINATION[d]).join(', ')}</p>
                </button>
              );
            })}
          </div>
        )}
      </Section>

      <Section
        screen={SCREEN}
        title="Product picker"
        label={needsProduct ? '2 · Which product and pack?' : '2 · Which brand?'}
        hint="Only your own brands and products can be advertised"
        state={products}
        idle={objective === null && 'Pick the objective first'}
      >
        {(list) =>
          list.length === 0 ? (
            <EmptyState compact title="No listed products yet" text="Products appear once FarmX lists them." />
          ) : needsProduct ? (
            <div className="space-y-3">
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((p) => {
                  const on = productId === p.id;
                  return (
                    <label key={p.id} className={cn('flex items-center gap-3 rounded-xl border p-2.5 text-sm', on && 'border-primary bg-primary-soft/50')}>
                      <input
                        type="radio"
                        name="product"
                        checked={on}
                        onChange={() => {
                          setProductId(p.id);
                          setVariantId(p.variants.find((v) => v.isActive)?.id ?? null);
                        }}
                        className="size-4 accent-[var(--primary)]"
                      />
                      {p.imageUrl === null ? <span className="size-10 rounded-lg bg-surface-muted" /> : <img src={p.imageUrl} alt="" className="size-10 rounded-lg object-cover" loading="lazy" />}
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{p.name}</span>
                        <span className="block text-xs text-muted-foreground">
                          {p.brand.name}
                          {p.isPrescriptionRequired && ' · Rx: a clinical check is added'}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
              {product !== undefined && (
                <label className="block space-y-1.5 text-sm font-medium">
                  Pack
                  <select value={variantId ?? ''} onChange={(ev) => setVariantId(ev.target.value)} className="field-input w-64 font-normal">
                    {product.variants
                      .filter((v) => v.isActive)
                      .map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name}
                          {v.availability.inStock ? '' : ' (out of stock)'}
                        </option>
                      ))}
                  </select>
                </label>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {brands.map((b) => (
                <button key={b.id} type="button" aria-pressed={brandId === b.id} onClick={() => setBrandId(b.id)} className={chip(brandId === b.id)}>
                  {b.name}
                </button>
              ))}
            </div>
          )
        }
      </Section>

      {bookingId === null && (
        <div className="panel space-y-1.5 p-4 sm:p-5">
          <label htmlFor="campaign" className="text-sm font-medium">
            Campaign name
          </label>
          <Input id="campaign" value={campaignName} maxLength={80} placeholder="e.g. Broiler starter, January" onChange={(ev) => setCampaignName(ev.target.value)} className="max-w-md" />
          <p className="text-xs text-muted-foreground">Bookings of one campaign are reported together.</p>
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Section screen={SCREEN} title="Audience builder" label="3 · Who should see it?" state={{ data: territories.data, pending: false, error: territories.error, refetch: territories.refetch }}>
          {(list) => (
            <div className="space-y-5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium">
                    Districts and mandals{' '}
                    {audience.territoryCodes.length + audience.mandalKeys.length > 0 && (
                      <span className="text-muted-foreground">· {audience.territoryCodes.length + audience.mandalKeys.length} picked</span>
                    )}
                  </p>
                  <SearchBox value={place} onChange={setPlace} label="Search districts" placeholder="District or mandal" />
                </div>
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {list
                    .filter((t) => q === '' || t.name.toLowerCase().includes(q) || t.mandals.some((m) => m.name.toLowerCase().includes(q)))
                    .map((t) => {
                      const whole = audience.territoryCodes.includes(t.code);
                      return (
                        <div key={t.code} className="space-y-1.5">
                          <button type="button" aria-pressed={whole} onClick={() => setAudience((a) => ({ ...a, territoryCodes: toggle(a.territoryCodes, t.code), mandalKeys: a.mandalKeys.filter((k) => !k.startsWith(`${t.code}:`)) }))} className={chip(whole)}>
                            {t.name} <span className="text-xs text-muted-foreground">whole district</span>
                          </button>
                          {!whole && (
                            <div className="flex flex-wrap gap-1.5 pl-3">
                              {t.mandals
                                .filter((m) => q === '' || m.name.toLowerCase().includes(q) || t.name.toLowerCase().includes(q))
                                .map((m) => (
                                  <button key={m.mandalKey} type="button" aria-pressed={audience.mandalKeys.includes(m.mandalKey)} onClick={() => setAudience((a) => ({ ...a, mandalKeys: toggle(a.mandalKeys, m.mandalKey) }))} className={chip(audience.mandalKeys.includes(m.mandalKey))}>
                                    {m.name}
                                  </button>
                                ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Production type <span className="text-xs font-normal text-muted-foreground">(none = all)</span></p>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(PRODUCTION) as ProductionType[]).map((p) => (
                    <button key={p} type="button" aria-pressed={audience.productionTypes.includes(p)} onClick={() => setAudience((a) => ({ ...a, productionTypes: toggle(a.productionTypes, p) }))} className={chip(audience.productionTypes.includes(p))}>
                      {PRODUCTION[p]}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Farmer age <span className="text-xs font-normal text-muted-foreground">(none = any)</span></p>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(AGE) as AgeBand[]).map((b) => (
                    <button key={b} type="button" aria-pressed={audience.ageBands.includes(b)} onClick={() => setAudience((a) => ({ ...a, ageBands: toggle(a.ageBands, b) }))} className={chip(audience.ageBands.includes(b))}>
                      {AGE[b]}
                    </button>
                  ))}
                </div>
              </div>
              <label className={cn('inline-flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm', e !== undefined && !e.b2c.allowed && 'opacity-60')} title={e?.b2c.reason ?? undefined}>
                <input type="checkbox" checked={audience.includeB2c} disabled={e === undefined || !e.b2c.allowed} onChange={(ev) => setAudience((a) => ({ ...a, includeB2c: ev.target.checked }))} className="size-4 accent-[var(--primary)]" />
                Also show to home buyers (B2C)
                {e !== undefined && !e.b2c.allowed && <Lock className="size-3.5" aria-label={e.b2c.reason ?? 'Not allowed'} />}
              </label>
            </div>
          )}
        </Section>

        <Section screen={SCREEN} title="Audience builder" label="Reach" state={estimate} idle={!reachable && 'Pick at least one district or mandal'}>
          {(est) => (
            <div className="space-y-4">
              <div className={cn('rounded-2xl p-4', est.bookable ? 'bg-success/10' : 'bg-danger/10')}>
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="size-4" /> Farms in this audience
                </p>
                <p className={cn('num font-display text-4xl font-bold', est.bookable ? 'text-success' : 'text-danger')}>
                  {est.farms === null ? `< ${String(est.minimum)}` : formatNumber(est.farms)}
                </p>
                {est.fewerThanMinimum ? (
                  <p className="text-sm text-danger">At least {est.minimum} farms are needed, so no farm can be singled out.</p>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {PLACEMENT[est.startingFare.placementCode]} from {formatInrShort(toNumber(est.startingFare.fare))} a day
                  </p>
                )}
              </div>
              {est.suggestions.length > 0 && (
                <div>
                  <p className="mb-1 text-xs font-semibold text-muted-foreground">To widen it</p>
                  <ul className="list-disc space-y-0.5 pl-5 text-sm">
                    {est.suggestions.map((s) => (
                      <li key={s.action}>
                        {s.action} <span className="text-muted-foreground">(+{formatNumber(s.farms)} farms)</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {est.mandals.length > 0 && (
                <ul className="space-y-1 text-sm">
                  {est.mandals.slice(0, 8).map((m) => (
                    <li key={m.mandalKey} className="flex justify-between">
                      <span>{m.name}</span>
                      <span className="num text-muted-foreground">{m.farms === null ? 'few' : formatNumber(m.farms)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </Section>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {bookingId !== null ? (
          <ActionButton action={discard} variant="ghost" onClick={() => setAsking(true)}>
            <Trash2 /> Discard draft
          </ActionButton>
        ) : (
          <span />
        )}
        <ActionButton action={save} disabled={!ready || create.busy} onClick={() => void next()}>
          Placement and dates <ArrowRight />
        </ActionButton>
      </div>
      {asking && bookingId !== null && (
        <ConfirmDialog
          title="Discard this draft?"
          text="The choices made so far are deleted."
          confirmLabel="Discard"
          tone="danger"
          busy={discard.busy}
          onCancel={() => {
            discard.reset();
            setAsking(false);
          }}
          onConfirm={() =>
            void discard
              .run({ params: { id: bookingId } })
              .then(() => {
                discard.reset();
                void navigate('/ads/book', { replace: true });
                setAsking(false);
                setSeeded(false);
                setObjective(null);
                setProductId(null);
                setVariantId(null);
                setBrandId(null);
                setAudience(EMPTY);
              })
              .catch(fail)
          }
        />
      )}
    </div>
  );
}
