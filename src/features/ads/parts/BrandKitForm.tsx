import { Plus, Save, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { errorMessage } from '@/api/errors';
import { useVendorAction } from '@/api/vendor';
import { FileUpload } from '@/components/common/FileUpload';
import { ActionButton } from '@/components/data/ActionButton';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

import type { BrandKit } from '../types';
import { CREATIVE_RULE, useAssetUpload } from './useAssetUpload';

const MAX_COLOURS = 6;
const FONTS = ['Urbanist', 'Inter', 'Poppins', 'Roboto', 'Noto Sans'] as const;
const MAX_FONTS = 3;

/** Logo, colours and fonts the templates use (API #144 → #145). */
export function BrandKitForm({ kit, onSaved }: { kit: BrandKit; onSaved: () => void }) {
  const save = useVendorAction('putVendorBrandKit');
  const { upload, receiptOf } = useAssetUpload();
  const [logo, setLogo] = useState(kit.logoUrl === null ? [] : [kit.logoUrl]);
  const [colors, setColors] = useState(kit.colors);
  const [fonts, setFonts] = useState(kit.fonts);
  const logoNow = logo[0] ?? null;
  const dirty = JSON.stringify({ l: logoNow, c: colors, f: fonts }) !== JSON.stringify({ l: kit.logoUrl, c: kit.colors, f: kit.fonts });
  const toggleFont = (f: string) => setFonts((all) => (all.includes(f) ? all.filter((x) => x !== f) : all.length < MAX_FONTS ? [...all, f] : all));

  const submit = () => {
    const newLogo = logoNow !== null && logoNow !== kit.logoUrl ? receiptOf(logoNow) : undefined;
    const body = { colors, fonts, ...(newLogo !== undefined && { logoReceipt: newLogo }), ...(logoNow === null && kit.logoUrl !== null && { removeLogo: true }) };
    void save
      .run({ body })
      .then(() => {
        save.reset();
        toast.success('Brand kit saved');
        onSaved();
      })
      .catch((e: unknown) => toast.error(errorMessage(e)));
  };

  return (
    <div className="space-y-4">
      <FileUpload label="Logo" rule={CREATIVE_RULE} value={logo} onChange={setLogo} upload={upload} disabled={save.busy} />
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Colours</legend>
        <div className="flex flex-wrap items-center gap-2">
          {colors.map((c, i) => (
            <span key={`${c}-${String(i)}`} className="inline-flex items-center gap-1 rounded-lg border p-1">
              <input type="color" aria-label={`Colour ${String(i + 1)}`} value={c} onChange={(e) => setColors((all) => all.map((v, j) => (j === i ? e.target.value : v)))} className="size-8 cursor-pointer rounded bg-transparent" />
              <Button size="icon-sm" variant="ghost" aria-label={`Remove colour ${String(i + 1)}`} onClick={() => setColors((all) => all.filter((_, j) => j !== i))}>
                <X />
              </Button>
            </span>
          ))}
          {colors.length < MAX_COLOURS && (
            <Button size="sm" variant="outline" onClick={() => setColors((all) => [...all, '#1f7a4d'])}>
              <Plus /> Colour
            </Button>
          )}
        </div>
      </fieldset>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Fonts (up to {MAX_FONTS})</legend>
        <div className="flex flex-wrap gap-2">
          {FONTS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={fonts.includes(f)}
              onClick={() => toggleFont(f)}
              className={cn('rounded-full border px-3 py-1 text-sm', fonts.includes(f) ? 'border-primary bg-primary-soft font-medium' : 'hover:bg-surface-muted')}
            >
              {f}
            </button>
          ))}
        </div>
      </fieldset>
      <ActionButton action={save} className="w-full" disabled={!dirty} onClick={submit}>
        <Save /> Save brand kit
      </ActionButton>
    </div>
  );
}
