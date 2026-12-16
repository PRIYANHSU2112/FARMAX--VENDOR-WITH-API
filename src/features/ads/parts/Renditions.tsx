import { cn } from '@/lib/cn';

import type { Creative, PlacementCode } from '../types';
import { CreativeCanvas } from './CreativeCanvas';
import { PLACEMENT } from './labels';

/** The creative as farmers see it, with the Sponsored tag: uploaded sizes, or the Studio drawing. */
export function Renditions({ creative, only, className }: { creative: Creative; only?: PlacementCode | null; className?: string }) {
  const list = (Object.entries(creative.renditions) as [PlacementCode, NonNullable<Creative['renditions'][PlacementCode]>][]).filter(
    ([code]) => only === undefined || only === null || code === only,
  );
  if (list.length === 0) return <CreativeCanvas layers={creative.layers} />;
  return (
    <div className={cn('grid gap-3', className)}>
      {list.map(([code, r]) => (
        <figure key={code} className="space-y-1">
          <div className="relative overflow-hidden rounded-xl border bg-surface-muted" style={{ aspectRatio: `${String(r.width)} / ${String(r.height)}` }}>
            <img src={r.url} alt={`${PLACEMENT[code]} preview`} className="size-full object-cover" loading="lazy" />
            <span className="absolute top-2 left-2 rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-white">Sponsored</span>
          </div>
          <figcaption className="text-xs text-muted-foreground">
            {PLACEMENT[code]} · {r.width}×{r.height}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
