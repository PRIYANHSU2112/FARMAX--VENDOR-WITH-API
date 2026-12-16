import { useQuery } from '@tanstack/react-query';
import { CalendarClock, EyeOff, FileSpreadsheet, FileText } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';

import { api } from '@/api/client';
import { useVendorQuery } from '@/api/vendor';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/states';
import { DataTable, type Column } from '@/components/data/DataTable';
import { DateRangeFilter } from '@/components/data/DateRangeFilter';
import { rangeOf, type DateRange } from '@/components/data/dateRange';
import { DownloadButton } from '@/components/data/DownloadButton';
import { Funnel } from '@/components/data/Funnel';
import { FilterSelect } from '@/components/data/SearchBox';
import { Section } from '@/components/data/Section';
import { StatTiles } from '@/components/data/StatTiles';
import { Trend } from '@/components/data/Trend';
import { Button } from '@/components/ui/button';
import { formatInrShort, formatMoney, formatNumber, toNumber } from '@/lib/format';

import { AdsTabs } from './parts/AdsTabs';
import { PRODUCTION } from './parts/labels';
import type { Performance, ProductionType, Territory } from './types';

const SCREEN = 'V-21';

type MandalRow = Performance['mandals'][number];
type TypeRow = Performance['productionTypes'][number];
const pct = (v: number | null) => (v === null ? '—' : `${(v * 100).toFixed(2)}%`);
const roas = (v: number | null) => (v === null ? '—' : `${v.toFixed(1)}×`);
const money = (v: string) => formatMoney(toNumber(v), true);

const MANDALS: Column<MandalRow>[] = [
  { key: 'mandal', label: 'Mandal', cell: (r) => <span className="font-medium">{r.mandal}</span> },
  { key: 'farms', label: 'Farms', align: 'right', cell: (r) => <span className="num">{formatNumber(r.farms)}</span> },
  { key: 'impressions', label: 'Impressions', align: 'right', cell: (r) => <span className="num">{formatNumber(r.impressions)}</span> },
  { key: 'ctr', label: 'CTR', align: 'right', cell: (r) => pct(r.ctr) },
  { key: 'orders', label: 'Orders', align: 'right', cell: (r) => <span className="num">{formatNumber(r.orders)}</span> },
  { key: 'gmv', label: 'GMV', align: 'right', cell: (r) => <span className="num">{money(r.gmv)}</span> },
  { key: 'roas', label: 'ROAS', align: 'right', cell: (r) => roas(r.roas) },
];
const TYPES: Column<TypeRow>[] = [
  { key: 'type', label: 'Production type', cell: (r) => <span className="font-medium">{PRODUCTION[r.productionType as ProductionType] ?? r.productionType}</span> },
  ...(MANDALS.slice(1) as unknown as Column<TypeRow>[]),
];

function Hidden({ count, min }: { count: number; min: number }) {
  if (count === 0) return null;
  return (
    <p className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
      <EyeOff className="size-3" /> {count} hidden: fewer than {min} farms
    </p>
  );
}

/** @screen V-21 Ad performance report (Design Book p24): KPI row, funnel, GMV vs spend, territory table, export. */
export function PerformancePage() {
  const [range, setRange] = useState<DateRange>(() => rangeOf('30d'));
  const [territory, setTerritory] = useState('');
  const territories = useQuery({
    queryKey: ['getVendorAdsTerritories'],
    queryFn: async ({ signal }) => (await api.aux<Territory[]>('getVendorAdsTerritories', { signal })).data,
    staleTime: 10 * 60_000,
  });
  const query = useMemo(() => ({ from: range.from, to: range.to, territoryCode: territory === '' ? undefined : territory }), [range, territory]);
  // Summary, funnel and by-territory return the same answer: one call feeds every section.
  const perf = useVendorQuery<Performance>('getVendorAdsPerformanceSummary', { query });

  return (
    <div className="space-y-5">
      <PageHeader title="Ad performance" description="Reach, clicks and the sales your ads brought in; small groups stay hidden" />
      <AdsTabs active="performance" />

      <div className="panel flex flex-wrap items-center gap-2 p-3">
        <DateRangeFilter value={range} onChange={setRange} disabled={perf.pending} />
        <FilterSelect
          label="Territory"
          value={territory}
          onChange={setTerritory}
          disabled={perf.pending}
          options={[{ value: '', label: 'All districts' }, ...(territories.data ?? []).map((t) => ({ value: t.code, label: t.name }))]}
        />
      </div>

      <Section screen={SCREEN} title="KPI row" label="Results" state={perf}>
        {(s) => (
          <StatTiles
            items={[
              { label: 'Impressions', value: formatNumber(s.impressions) },
              { label: 'Unique farms', value: formatNumber(s.uniqueFarms) },
              { label: 'Clicks', value: formatNumber(s.clicks) },
              { label: 'Sales-call bookings', value: formatNumber(s.leads) },
              { label: 'Attributed GMV', value: formatInrShort(toNumber(s.gmv)), tone: 'success' },
              { label: 'Ad spend', value: formatInrShort(toNumber(s.spend)) },
              { label: 'ROAS', value: roas(s.roas), tone: s.roas !== null && s.roas >= 1 ? 'success' : 'warning' },
              { label: 'CTR', value: pct(s.ctr) },
            ]}
          />
        )}
      </Section>

      <div className="grid gap-5 xl:grid-cols-2">
        <Section screen={SCREEN} title="Funnel" label="Impression to order" state={perf}>
          {(f) =>
            f.steps.length === 0 || f.impressions === 0 ? (
              <EmptyState compact title="No activity in these dates" />
            ) : (
              <Funnel steps={f.steps.map((x) => ({ label: x.step, value: x.count }))} />
            )
          }
        </Section>
        <Section screen={SCREEN} title="GMV vs spend" label="GMV vs spend by week" state={perf}>
          {(f) =>
            f.weekly.length === 0 ? (
              <EmptyState compact title="No weeks in these dates" />
            ) : (
              <Trend
                data={f.weekly.map((w) => ({ week: w.weekStart, gmv: toNumber(w.gmv), spend: toNumber(w.spend) }))}
                x="week"
                series={[
                  { key: 'gmv', label: 'Attributed GMV', color: 'var(--primary)' },
                  { key: 'spend', label: 'Spend', color: 'var(--flame, var(--warning))', dashed: true },
                ]}
                format="money"
                height={260}
              />
            )
          }
        </Section>
      </div>

      <Section screen={SCREEN} title="Territory table" label="By mandal and production type" state={perf}>
        {(f) => (
          <>
            <DataTable columns={MANDALS} rows={f.mandals} rowKey={(r) => r.mandalKey} empty={<EmptyState compact title="No mandal rows in these dates" />} />
            <Hidden count={f.hiddenMandals} min={f.minFarms} />
            <div className="mt-4" />
            <DataTable columns={TYPES} rows={f.productionTypes} rowKey={(r) => r.productionType} empty={<EmptyState compact title="No rows in these dates" />} />
            <Hidden count={f.hiddenProductionTypes} min={f.minFarms} />
          </>
        )}
      </Section>

      <div className="panel flex flex-wrap items-center gap-2 p-3">
        {/* @part Export */}
        <DownloadButton op="getVendorAdsPerformanceExport" input={{ query: { ...query, format: 'xlsx' } }} name="farmx-ad-performance.xlsx" variant="outline">
          <FileSpreadsheet /> XLSX
        </DownloadButton>
        <DownloadButton op="getVendorAdsPerformanceExport" input={{ query: { ...query, format: 'pdf' } }} name="farmx-ad-performance.pdf" variant="outline">
          <FileText /> PDF
        </DownloadButton>
        <Button asChild variant="ghost">
          <Link to="/reports">
            <CalendarClock /> Weekly schedule in Reports
          </Link>
        </Button>
      </div>
    </div>
  );
}
