import { ImageOff, Plus } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router';

import { useVendorList, useVendorQuery } from '@/api/vendor';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/states';
import { type Column } from '@/components/data/DataTable';
import { ListPanel } from '@/components/data/ListPanel';
import { Pill } from '@/components/data/Pill';
import { Section } from '@/components/data/Section';
import { Button } from '@/components/ui/button';
import { formatDateTime } from '@/lib/format';

import { AdsTabs } from './parts/AdsTabs';
import { BrandKitForm } from './parts/BrandKitForm';
import { CreativeWorkbench } from './parts/CreativeWorkbench';
import { CREATIVE } from './parts/labels';
import { NewCreativeSheet } from './parts/NewCreativeSheet';
import type { BrandKit, Creative, TemplateCode, TemplateSet } from './types';

const SCREEN = 'V-19';

const thumb = (c: Creative) => Object.values(c.renditions).find((r) => r !== undefined)?.url ?? null;

/** @screen V-19 Creative Studio (Design Book p22): templates, brand kit, creatives, text, pre-checks, sizes. English text only. */
export function StudioPage() {
  const [params, setParams] = useSearchParams();
  const selected = params.get('creative');
  const [creating, setCreating] = useState<TemplateCode | null | false>(false);
  const templates = useVendorQuery<TemplateSet>('getVendorCreativesTemplates');
  const kit = useVendorQuery<BrandKit>('getVendorBrandKit');
  const creatives = useVendorList<Creative>('getVendorCreatives');
  const detail = useVendorQuery<Creative>('getVendorCreativesById', { params: { id: selected ?? '-' } }, selected !== null);
  const names = new Map((templates.data?.templates ?? []).map((t) => [t.code, t.name]));
  const changed = () => {
    void detail.refetch();
    void creatives.refetch();
  };
  const columns: Column<Creative>[] = [
    {
      key: 'name',
      label: 'Creative',
      cell: (r) => {
        const url = thumb(r);
        return (
          <span className="flex items-center gap-2.5">
            <span className="grid h-9 w-16 shrink-0 place-items-center overflow-hidden rounded-md border bg-surface-muted">
              {url === null ? <ImageOff className="size-4 text-muted-foreground" /> : <img src={url} alt="" className="size-full object-cover" loading="lazy" />}
            </span>
            <span className="font-medium">{r.name}</span>
          </span>
        );
      },
    },
    { key: 'design', label: 'Design', cell: (r) => (r.templateCode === null ? 'Own design' : (names.get(r.templateCode) ?? r.templateCode)) },
    { key: 'format', label: 'Format', cell: (r) => (r.format === 'VIDEO' ? 'Video' : 'Picture') },
    { key: 'status', label: 'Status', cell: (r) => <Pill tone={CREATIVE[r.status].tone}>{CREATIVE[r.status].label}</Pill> },
    { key: 'at', label: 'Updated', hideOnCard: true, cell: (r) => formatDateTime(r.updatedAt) },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Creative Studio"
        description="Make ads from FarmX templates or upload your own; text is English only"
        actions={
          <Button disabled={templates.data === undefined} onClick={() => setCreating(null)}>
            <Plus /> New creative
          </Button>
        }
      />
      <AdsTabs active="studio" />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Section screen={SCREEN} title="Template list" label="Templates" hint="FarmX layouts; prices come from the live price list" state={templates}>
          {(t) =>
            t.templates.length === 0 ? (
              <EmptyState compact title="No templates yet" />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
                {t.templates.map((x) => (
                  <div key={x.code} className="flex flex-col justify-between gap-3 rounded-xl border p-3">
                    <span>
                      <span className="block text-sm font-medium">{x.name}</span>
                      <span className="text-xs text-muted-foreground">{x.description}</span>
                    </span>
                    <Button size="sm" variant="outline" className="self-start" onClick={() => setCreating(x.code)}>
                      Use
                    </Button>
                  </div>
                ))}
              </div>
            )
          }
        </Section>

        <Section screen={SCREEN} title="Brand kit" label="Brand kit" state={kit}>
          {(k) => <BrandKitForm kit={k} onSaved={() => void kit.refetch()} />}
        </Section>
      </div>

      <ListPanel
        screen={SCREEN}
        title="Creatives"
        label="Your creatives"
        source={creatives}
        columns={columns}
        rowKey={(r) => r.id}
        onOpen={(r) => setParams({ creative: r.id }, { replace: true })}
        empty={<EmptyState compact title="No creatives yet" text="Pick a template above to make the first one." />}
      />

      {(detail.pending || selected !== null) && <CreativeWorkbench detail={detail} set={templates.data} onChanged={changed} />}

      {creating !== false && templates.data !== undefined && (
        <NewCreativeSheet
          set={templates.data}
          templateCode={creating}
          onClose={() => setCreating(false)}
          onCreated={(id) => {
            setCreating(false);
            void creatives.refetch();
            setParams({ creative: id }, { replace: true });
          }}
        />
      )}
    </div>
  );
}
