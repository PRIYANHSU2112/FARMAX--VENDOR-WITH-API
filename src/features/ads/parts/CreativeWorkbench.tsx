import { CheckCircle2, ImagePlus, Save, ShieldCheck, Trash2, XCircle } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { errorMessage } from '@/api/errors';
import { uploadCreative } from '@/api/upload';
import { useVendorAction, type ReadState } from '@/api/vendor';
import { FormField } from '@/components/common/FormField';
import { ActionButton } from '@/components/data/ActionButton';
import { FilePickButton } from '@/components/data/FilePickButton';
import { Pill } from '@/components/data/Pill';
import { Section } from '@/components/data/Section';
import { Input } from '@/components/ui/input';
import { acceptOf, checkChosen } from '@/lib/files';
import { formatDateTime } from '@/lib/format';

import type { Creative, Cta, PlacementCode, TemplateSet } from '../types';
import { CreativeCanvas } from './CreativeCanvas';
import { CREATIVE, CTA, hasIndicScript, PLACEMENT } from './labels';
import { Renditions } from './Renditions';
import { CREATIVE_RULE, VIDEO_RULE } from './useAssetUpload';

const SCREEN = 'V-19';
const ALL_CTAS = Object.keys(CTA) as Cta[];

/** Text, sizes and pre-checks of one creative (API #149–#152). A creative is READY once its checks pass. */
export function CreativeWorkbench({ detail, set, onChanged }: { detail: ReadState<Creative>; set: TemplateSet | undefined; onChanged: () => void }) {
  const c = detail.data;
  const [seed, setSeed] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [headline, setHeadline] = useState('');
  const [subline, setSubline] = useState('');
  const [cta, setCta] = useState<Cta>('VIEW_PRODUCT');
  const [poster, setPoster] = useState<Partial<Record<PlacementCode, string>>>({});
  if (c !== undefined && seed !== `${c.id}:${String(c.version)}`) {
    setSeed(`${c.id}:${String(c.version)}`);
    setName(c.name);
    setHeadline(c.layers.headline);
    setSubline(c.layers.subline ?? '');
    setCta(c.layers.cta);
  }
  const save = useVendorAction<Creative>('putVendorCreativesById');
  const precheck = useVendorAction<Creative>('postVendorCreativesByIdPrecheck');
  const sizes = useVendorAction<Creative>('postVendorCreativesByIdRenditions');
  const [uploading, setUploading] = useState<PlacementCode | null>(null);

  const template = set?.templates.find((t) => t.code === c?.templateCode);
  const ctas = template?.ctas ?? ALL_CTAS;
  const dirty = c !== undefined && (name !== c.name || headline !== c.layers.headline || subline !== (c.layers.subline ?? '') || cta !== c.layers.cta);
  const indic = [name, headline, subline].some(hasIndicScript);
  const video = c?.format === 'VIDEO';
  const slots = (set?.placements ?? []).filter((p) => p.upload && (!video || p.video));
  const done = (msg: string) => () => {
    toast.success(msg);
    onChanged();
  };

  const putSize = async (code: PlacementCode, file: File) => {
    if (c === undefined) return;
    const problem = checkChosen(file, video ? VIDEO_RULE : CREATIVE_RULE);
    if (problem !== null) {
      toast.error(problem);
      return;
    }
    setUploading(code);
    try {
      const up = await uploadCreative(file);
      const posterReceipt = poster[code];
      if (video && posterReceipt === undefined) {
        toast.error('Add the poster picture first');
        return;
      }
      await sizes.run({ params: { id: c.id }, body: { expectedVersion: c.version, items: [{ placementCode: code, receipt: up.receipt, ...(posterReceipt !== undefined && { posterReceipt }) }] } });
      sizes.reset();
      done(`${PLACEMENT[code]} size saved`)();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setUploading(null);
    }
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
      <Section
        screen={SCREEN}
        title="Editor with layer list"
        label={c === undefined ? 'Editor' : `Editor · ${c.name}`}
        hint={c?.source === 'UPLOAD' ? 'Your own design: upload each size below' : 'Text sits where the template puts it'}
        state={detail}
        actions={c !== undefined && <Pill tone={CREATIVE[c.status].tone}>{CREATIVE[c.status].label}</Pill>}
      >
        {(cr) => (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="space-y-3">
              <FormField id="cw-name" label="Creative name" required error={hasIndicScript(name) ? 'English only' : undefined}>
                <Input id="cw-name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />
              </FormField>
              <FormField id="cw-headline" label="Headline" required error={hasIndicScript(headline) ? 'English only' : undefined}>
                <Input id="cw-headline" value={headline} maxLength={60} onChange={(e) => setHeadline(e.target.value)} />
              </FormField>
              <FormField id="cw-subline" label="Sub-line" error={hasIndicScript(subline) ? 'English only' : undefined}>
                <Input id="cw-subline" value={subline} maxLength={90} onChange={(e) => setSubline(e.target.value)} />
              </FormField>
              <FormField id="cw-cta" label="Button" required>
                <select id="cw-cta" value={cta} onChange={(e) => setCta(e.target.value as Cta)} className="field-input">
                  {ctas.map((x) => (
                    <option key={x} value={x}>
                      {CTA[x]}
                    </option>
                  ))}
                </select>
              </FormField>
              <ActionButton
                action={save}
                disabled={!dirty || indic || name.trim().length < 2 || headline.trim().length < 2}
                onClick={() =>
                  void save
                    .run({
                      params: { id: cr.id },
                      body: { expectedVersion: cr.version, name: name.trim(), layers: { headline: headline.trim(), subline: subline.trim() === '' ? null : subline.trim(), cta, textBoxes: cr.layers.textBoxes } },
                    })
                    .then(() => {
                      save.reset();
                      done('Saved: run the checks again')();
                    })
                    .catch((e: unknown) => toast.error(errorMessage(e)))
                }
              >
                <Save /> Save text
              </ActionButton>
            </div>
            <CreativeCanvas layers={{ ...cr.layers, headline, subline: subline === '' ? null : subline, cta }} />
          </div>
        )}
      </Section>

      <div className="space-y-5">
        <Section screen={SCREEN} title="Automated pre-checks" label="Pre-checks" hint={c?.precheckAt == null ? 'Not run yet' : `Last run ${formatDateTime(c.precheckAt)}`} state={detail}>
          {(cr) => (
            <div className="space-y-3">
              {cr.precheck.length > 0 && (
                <ul className="space-y-2">
                  {cr.precheck.map((p) => (
                    <li key={p.check} className="flex gap-2 text-sm">
                      {p.passed ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" /> : <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" />}
                      <span className="min-w-0">
                        <span className="font-medium">{p.check.replaceAll('_', ' ').toLowerCase()}</span>
                        {!p.passed && p.fix !== null && <span className="block text-muted-foreground">{p.fix}</span>}
                        {p.matches.map((m) => (
                          <span key={m.term} className="block text-xs text-muted-foreground">
                            “{m.term}”{m.suggestion !== null && ` → try “${m.suggestion}”`}
                          </span>
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {cr.needsClinical && <p className="text-xs text-muted-foreground">A FarmX vet reviews clinical claims after booking.</p>}
              <ActionButton
                action={precheck}
                variant="outline"
                className="w-full"
                disabled={dirty}
                onClick={() =>
                  void precheck
                    .run({ params: { id: cr.id } })
                    .then((r) => {
                      precheck.reset();
                      toast[r.status === 'READY' ? 'success' : 'warning'](r.status === 'READY' ? 'All checks passed: ready to book' : 'Some checks failed: fix them and run again');
                      onChanged();
                    })
                    .catch((e: unknown) => toast.error(errorMessage(e)))
                }
              >
                <ShieldCheck /> Run checks
              </ActionButton>
            </div>
          )}
        </Section>

        <Section screen={SCREEN} title="Renditions" label="Sizes" hint={video ? 'MP4 with a poster picture per size' : 'One picture per placement size'} state={detail}>
          {(cr) => (
            <div className="space-y-3">
              <Renditions creative={cr} />
              {/* @part V-19 · Assets */}
              <ul className="divide-y rounded-lg border">
                {slots.map((p) => {
                  const code = p.placementCode as PlacementCode;
                  const has = cr.renditions[code] !== undefined;
                  return (
                    <li key={code} className="flex flex-wrap items-center gap-2 px-3 py-2 text-sm">
                      <span className="min-w-0 flex-1">
                        {PLACEMENT[code]}
                        {p.width !== null && p.height !== null && <span className="ml-1 text-xs text-muted-foreground">{p.width}×{p.height}</span>}
                      </span>
                      {video && (
                        <FilePickButton
                          action={sizes}
                          size="sm"
                          variant="ghost"
                          accept={acceptOf(CREATIVE_RULE)}
                          onFile={(f) =>
                            void uploadCreative(f)
                              .then((u) => setPoster((all) => ({ ...all, [code]: u.receipt })))
                              .catch((e: unknown) => toast.error(errorMessage(e)))
                          }
                        >
                          {poster[code] === undefined ? 'Poster' : 'Poster ✓'}
                        </FilePickButton>
                      )}
                      <FilePickButton size="sm" variant="outline" action={sizes} disabled={uploading !== null} accept={acceptOf(video ? VIDEO_RULE : CREATIVE_RULE)} onFile={(f) => void putSize(code, f)}>
                        <ImagePlus /> {has ? 'Replace' : 'Upload'}
                      </FilePickButton>
                      {has && (
                        <ActionButton
                          size="icon-sm"
                          variant="ghost"
                          aria-label={`Remove ${PLACEMENT[code]} size`}
                          action={sizes}
                          onClick={() =>
                            void sizes
                              .run({ params: { id: cr.id }, body: { expectedVersion: cr.version, items: [], remove: [code] } })
                              .then(() => {
                                sizes.reset();
                                done('Size removed')();
                              })
                              .catch((e: unknown) => toast.error(errorMessage(e)))
                          }
                        >
                          <Trash2 />
                        </ActionButton>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </Section>
      </div>
    </div>
  );
}
