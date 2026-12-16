import { Plus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { errorMessage } from '@/api/errors';
import { useVendorAction, useVendorQuery } from '@/api/vendor';
import { FormField } from '@/components/common/FormField';
import { ActionButton } from '@/components/data/ActionButton';
import { Segmented } from '@/components/data/Segmented';
import { Input } from '@/components/ui/input';
import { Sheet } from '@/components/ui/sheet';

import type { Creative, Cta, EligibleProduct, TemplateCode, TemplateSet } from '../types';
import { CTA, hasIndicScript } from './labels';

const ALL_CTAS = Object.keys(CTA) as Cta[];

/** New creative: a FarmX template (Studio) or your own design (upload) for one product pack (API #148). */
export function NewCreativeSheet({ set, templateCode, onClose, onCreated }: { set: TemplateSet; templateCode: TemplateCode | null; onClose: () => void; onCreated: (creativeId: string) => void }) {
  const products = useVendorQuery<EligibleProduct[]>('getVendorAdsEligibleProducts', { query: { limit: 100 } });
  const create = useVendorAction<Creative>('postVendorCreatives');
  const [source, setSource] = useState<'STUDIO' | 'UPLOAD'>('STUDIO');
  const [format, setFormat] = useState<'IMAGE' | 'VIDEO'>('IMAGE');
  const [code, setCode] = useState<TemplateCode | ''>(templateCode ?? set.templates[0]?.code ?? '');
  const [name, setName] = useState('');
  const [productId, setProductId] = useState('');
  const [variantId, setVariantId] = useState('');
  const [headline, setHeadline] = useState('');
  const [subline, setSubline] = useState('');
  const template = source === 'STUDIO' ? set.templates.find((t) => t.code === code) : undefined;
  const ctas = template?.ctas ?? ALL_CTAS;
  const [cta, setCta] = useState<Cta>(ctas[0] ?? 'VIEW_PRODUCT');
  const product = (products.data ?? []).find((p) => p.id === productId);
  const indic = [name, headline, subline].some(hasIndicScript);
  const ready = name.trim().length >= 2 && headline.trim().length >= 2 && !indic && (source === 'UPLOAD' || code !== '') && ctas.includes(cta);
  const close = () => {
    if (!create.busy) onClose();
  };

  const submit = () => {
    const body = {
      name: name.trim(),
      source,
      format: source === 'STUDIO' ? 'IMAGE' : format,
      ...(template !== undefined && { templateCode: template.code }),
      ...(productId !== '' && { productId }),
      ...(variantId !== '' && { variantId }),
      layers: { headline: headline.trim(), subline: subline.trim() === '' ? null : subline.trim(), cta },
    };
    void create
      .run({ body })
      .then((c) => {
        create.reset();
        toast.success('Creative made: add its sizes and run the checks');
        onCreated(c.id);
      })
      .catch((e: unknown) => toast.error(errorMessage(e)));
  };

  return (
    <Sheet
      open
      onOpenChange={(o) => !o && close()}
      title="New creative"
      description="Text is English only; prices are never typed (the live price chip shows them)"
      footer={
        <ActionButton action={create} className="w-full" disabled={!ready} onClick={submit}>
          <Plus /> Create creative
        </ActionButton>
      }
    >
      <div className="space-y-4">
        <Segmented
          label="Design"
          value={source}
          onChange={setSource}
          options={[
            { value: 'STUDIO', label: 'FarmX template' },
            { value: 'UPLOAD', label: 'My own design' },
          ]}
        />
        {source === 'STUDIO' ? (
          <FormField id="nc-template" label="Template" required help={template?.description}>
            <select id="nc-template" value={code} onChange={(e) => setCode(e.target.value as TemplateCode)} className="field-input">
              {set.templates.map((t) => (
                <option key={t.code} value={t.code}>
                  {t.name}
                </option>
              ))}
            </select>
          </FormField>
        ) : (
          <Segmented
            label="Format"
            value={format}
            onChange={setFormat}
            options={[
              { value: 'IMAGE', label: 'Picture' },
              { value: 'VIDEO', label: `Video (up to ${String(set.limits.videoMaxSeconds)} s)` },
            ]}
          />
        )}
        <FormField id="nc-name" label="Creative name" required error={hasIndicScript(name) ? 'English only' : undefined}>
          <Input id="nc-name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />
        </FormField>
        <FormField id="nc-product" label="Product" help="Optional: ties the creative to one pack so its price chip stays live">
          <select
            id="nc-product"
            value={productId}
            onChange={(e) => {
              setProductId(e.target.value);
              setVariantId('');
            }}
            disabled={products.data === undefined}
            className="field-input disabled:opacity-50"
          >
            <option value="">No product</option>
            {(products.data ?? []).map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </FormField>
        {product !== undefined && (
          <FormField id="nc-pack" label="Pack">
            <select id="nc-pack" value={variantId} onChange={(e) => setVariantId(e.target.value)} className="field-input">
              <option value="">Any pack</option>
              {product.variants
                .filter((v) => v.isActive)
                .map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
            </select>
          </FormField>
        )}
        <FormField id="nc-headline" label="Headline" required error={hasIndicScript(headline) ? 'English only' : undefined}>
          <Input id="nc-headline" value={headline} maxLength={60} onChange={(e) => setHeadline(e.target.value)} />
        </FormField>
        <FormField id="nc-subline" label="Sub-line" error={hasIndicScript(subline) ? 'English only' : undefined}>
          <Input id="nc-subline" value={subline} maxLength={90} onChange={(e) => setSubline(e.target.value)} />
        </FormField>
        <FormField id="nc-cta" label="Button" required>
          <select id="nc-cta" value={cta} onChange={(e) => setCta(e.target.value as Cta)} className="field-input">
            {ctas.map((c) => (
              <option key={c} value={c}>
                {CTA[c]}
              </option>
            ))}
          </select>
        </FormField>
      </div>
    </Sheet>
  );
}
