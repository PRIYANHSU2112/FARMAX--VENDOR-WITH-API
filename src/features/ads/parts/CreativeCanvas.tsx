import type { Creative } from '../types';
import { CTA } from './labels';

/**
 * Preview of a Studio creative: the app draws the headline, subline, call to action and the live
 * price chip over the product picture. Text boxes are fractions of the canvas (ads text density).
 */
export function CreativeCanvas({ layers, logoUrl, color }: { layers: Creative['layers']; logoUrl?: string | null; color?: string }) {
  const box = (i: number, fallback: { x: number; y: number; w: number; h: number }) => {
    const b = layers.textBoxes[i] ?? fallback;
    return { left: `${String(b.x * 100)}%`, top: `${String(b.y * 100)}%`, width: `${String(b.w * 100)}%`, height: `${String(b.h * 100)}%` };
  };
  return (
    <div
      role="img"
      aria-label="Creative preview"
      className="relative w-full overflow-hidden rounded-xl border shadow-sm"
      style={{ aspectRatio: '1200 / 628', background: `linear-gradient(135deg, ${color ?? '#1f6f43'}, #0f172a)`, containerType: 'inline-size' }}
    >
      <div className="absolute flex items-center" style={box(0, { x: 0.06, y: 0.18, w: 0.6, h: 0.22 })}>
        <span className="w-full leading-tight font-bold break-words text-white" style={{ fontSize: '6cqw' }}>
          {layers.headline}
        </span>
      </div>
      {layers.subline !== null && layers.subline !== '' && (
        <div className="absolute flex items-center" style={box(1, { x: 0.06, y: 0.44, w: 0.6, h: 0.14 })}>
          <span className="w-full leading-tight break-words text-white/85" style={{ fontSize: '3.4cqw' }}>
            {layers.subline}
          </span>
        </div>
      )}
      <div className="absolute flex items-center" style={box(2, { x: 0.06, y: 0.68, w: 0.26, h: 0.12 })}>
        <span className="rounded-full bg-white px-[3cqw] py-[1cqw] font-semibold text-slate-900" style={{ fontSize: '2.8cqw' }}>
          {CTA[layers.cta]}
        </span>
      </div>
      {logoUrl !== undefined && logoUrl !== null && <img src={logoUrl} alt="" className="absolute right-[3%] bottom-[5%] h-[14%] object-contain" />}
      <span className="absolute top-[3%] left-[2%] rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-semibold text-white">Sponsored</span>
    </div>
  );
}
