import { CheckCircle2, PauseCircle, XCircle } from 'lucide-react';
import { useSearchParams } from 'react-router';

import { useVendorList, useVendorQuery } from '@/api/vendor';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/states';
import { type Column } from '@/components/data/DataTable';
import { ListPanel } from '@/components/data/ListPanel';
import { Pill } from '@/components/data/Pill';
import { Section } from '@/components/data/Section';
import { StatTiles } from '@/components/data/StatTiles';
import { formatDate, formatMoney, formatNumber, toNumber } from '@/lib/format';

import { AdsTabs } from './parts/AdsTabs';
import { BOOKING, OBJECTIVE, PLACEMENT } from './parts/labels';
import type { Campaign, CampaignDetail } from './types';

const SCREEN = 'V-20a';
const roas = (v: number | null) => (v === null ? '—' : `${v.toFixed(1)}×`);

/** The eight serving conditions, as ads-service names them. */
const CONDITIONS: { key: string; label: string }[] = [
  { key: 'authorised', label: 'Authorized by FarmX' },
  { key: 'paid', label: 'Paid' },
  { key: 'inStock', label: 'Product in stock' },
  { key: 'audienceOk', label: 'Audience big enough' },
  { key: 'creativeValidated', label: 'Creative validated' },
  { key: 'productActive', label: 'Product listed, not recalled' },
  { key: 'licencesValid', label: 'Licences valid' },
  { key: 'placementAllowed', label: 'Placement on sale' },
];
const CAUSE: Record<string, string> = {
  STOCK_OUT: 'out of stock',
  PRODUCT: 'product not listed',
  RECALL: 'batch recall',
  LICENCE: 'licence not valid',
  CREATIVE: 'creative not validated',
  PLACEMENT: 'placement paused',
  AUDIENCE: 'audience too small',
  ADMIN: 'paused by FarmX',
};

const COLUMNS: Column<Campaign>[] = [
  { key: 'name', label: 'Campaign', cell: (r) => <span className="font-medium">{r.name}</span> },
  { key: 'objective', label: 'Objective', cell: (r) => OBJECTIVE[r.objective].label },
  {
    key: 'status',
    label: 'Bookings',
    cell: (r) => (
      <span className="flex flex-wrap gap-1">
        {Object.entries(r.statuses).map(([s, n]) => (
          <Pill key={s} tone={BOOKING[s as keyof typeof BOOKING]?.tone ?? 'muted'}>
            {n} {BOOKING[s as keyof typeof BOOKING]?.label.toLowerCase() ?? s}
          </Pill>
        ))}
      </span>
    ),
  },
  { key: 'spend', label: 'Spend', align: 'right', cell: (r) => <span className="num">{formatMoney(toNumber(r.spend), true)}</span> },
  { key: 'impressions', label: 'Impressions', align: 'right', cell: (r) => <span className="num">{formatNumber(r.impressions)}</span> },
  { key: 'orders', label: 'Orders', align: 'right', cell: (r) => <span className="num">{formatNumber(r.orders)}</span> },
  { key: 'roas', label: 'ROAS', align: 'right', cell: (r) => <span className="num font-semibold">{roas(r.roas)}</span> },
];

/** @screen V-20a Campaigns (Design Book p23): results per campaign and the eight serving conditions. */
export function CampaignsPage() {
  const [params, setParams] = useSearchParams();
  const selected = params.get('campaign');
  const list = useVendorList<Campaign>('getVendorAdsCampaigns');
  const detail = useVendorQuery<CampaignDetail>('getVendorAdsCampaignsById', { params: { id: selected ?? '-' } }, selected !== null);

  return (
    <div className="space-y-5">
      <PageHeader title="Campaigns" description="What each campaign spent and sold, and why a paused booking is not serving" />
      <AdsTabs active="campaigns" />

      <ListPanel
        screen={SCREEN}
        title="Campaign rows"
        label="Campaigns"
        source={list}
        columns={COLUMNS}
        rowKey={(r) => r.id}
        onOpen={(r) => setParams({ campaign: r.id }, { replace: true })}
        empty={<EmptyState compact title="No campaigns yet" text="A campaign starts with your first booking." />}
      />

      {selected !== null && (
        <Section screen={SCREEN} title="Serving conditions" label={detail.data === undefined ? 'Serving conditions' : `Serving conditions · ${detail.data.name}`} state={detail}>
          {(c) => (
            <div className="space-y-4">
              <StatTiles
                cols={3}
                items={[
                  { label: 'Spend', value: formatMoney(toNumber(c.spend), true) },
                  { label: 'Attributed sales', value: formatMoney(toNumber(c.gmv), true) },
                  { label: 'ROAS', value: roas(c.roas) },
                ]}
              />
              {c.bookings.length === 0 && <EmptyState compact title="No bookings in this campaign" />}
              {c.bookings.map((b) => {
                const cond = b.serving.conditions;
                const checked = typeof cond.checkedAt === 'string' ? cond.checkedAt : null;
                return (
                  <div key={b.id} className="space-y-2 rounded-xl border p-3">
                    <p className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-mono font-semibold">{b.bookingNo}</span>
                      <span className="text-muted-foreground">
                        {PLACEMENT[b.placementCode]}
                        {b.startDate !== null && ` · ${formatDate(b.startDate)} – ${formatDate(b.endDate ?? b.startDate)}`}
                      </span>
                      <Pill tone={BOOKING[b.status].tone}>{BOOKING[b.status].label}</Pill>
                    </p>
                    {b.serving.pauseCauses.length > 0 && (
                      <p className="flex items-start gap-2 rounded-lg bg-warning/10 px-3 py-2 text-sm">
                        <PauseCircle className="mt-0.5 size-4 shrink-0 text-warning" />
                        Not serving: {b.serving.pauseCauses.map((x) => CAUSE[x] ?? x).join(', ')}. Paused days are credited back as slot-days.
                      </p>
                    )}
                    {checked !== null && (
                      <ul className="grid gap-1.5 sm:grid-cols-2">
                        {CONDITIONS.map((x) => (
                          <li key={x.key} className="flex items-center gap-2 text-sm">
                            {cond[x.key] === true ? <CheckCircle2 className="size-4 shrink-0 text-success" /> : <XCircle className="size-4 shrink-0 text-danger" />}
                            {x.label}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Section>
      )}
    </div>
  );
}
