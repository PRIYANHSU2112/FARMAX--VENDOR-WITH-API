import { isoDay } from '@/components/data/dateRange';
import { cn } from '@/lib/cn';
import { formatInrShort, toNumber } from '@/lib/format';

import type { FillTag, PlacementCalendar } from '../types';

const FILL: Record<FillTag, { label: string; tint: string }> = {
  SAVER: { label: 'Saver fare', tint: 'bg-success/10' },
  STANDARD: { label: 'Standard', tint: 'bg-info/10' },
  FLEX: { label: 'Flex', tint: 'bg-warning/12' },
  LAST_SLOTS: { label: 'Last seats', tint: 'bg-danger/12' },
};
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

type Day = PlacementCalendar['days'][number];

/** A month of slot-days like a seat map: live fare, fill tag, seats left; full and closed days cannot be picked. */
export function SeatCalendar({ month, days, selected, onToggle }: { month: string; days: readonly Day[]; selected: readonly string[]; onToggle: (date: string) => void }) {
  const [y, m] = month.split('-').map(Number);
  const first = new Date(y ?? 0, (m ?? 1) - 1, 1);
  const count = new Date(y ?? 0, m ?? 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7;
  const byDate = new Map(days.map((d) => [d.day, d]));

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-muted-foreground">
        {WEEK.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: lead }, (_, i) => (
          <span key={`lead-${String(i)}`} />
        ))}
        {Array.from({ length: count }, (_, i) => {
          const date = isoDay(new Date(first.getFullYear(), first.getMonth(), i + 1));
          const d = byDate.get(date);
          const on = selected.includes(date);
          const blocked = d === undefined || !d.available;
          return (
            <button
              key={date}
              type="button"
              disabled={blocked && !on}
              aria-pressed={on}
              title={d?.reason ?? undefined}
              aria-label={
                d === undefined || d.fare === null
                  ? `${date}: not on sale`
                  : `${date}: ${formatInrShort(toNumber(d.fare))}${d.seatsLeft === null ? '' : `, ${String(d.seatsLeft)} seats left`}${d.available ? '' : `, ${d.reason ?? 'closed'}`}`
              }
              onClick={() => onToggle(date)}
              className={cn(
                'relative flex min-h-16 flex-col rounded-lg border p-1.5 text-left transition-colors',
                d !== undefined && FILL[d.fillTag].tint,
                on && 'border-primary ring-2 ring-primary',
                blocked && 'cursor-not-allowed opacity-45',
                !blocked && !on && 'hover:border-primary/50',
              )}
            >
              <span className="text-xs font-semibold">{i + 1}</span>
              {d !== undefined && d.fare !== null && (
                <>
                  <span className={cn('num text-[11px] font-medium', !d.available && 'line-through')}>{formatInrShort(toNumber(d.fare))}</span>
                  {d.seatsLeft !== null && <span className="mt-auto text-[10px] text-muted-foreground">{d.seatsLeft} left</span>}
                  {!d.available && <span className="absolute top-1 right-1 text-[9px] font-bold text-danger">FULL</span>}
                </>
              )}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-3 text-xs">
        {(Object.keys(FILL) as FillTag[]).map((b) => (
          <span key={b} className="flex items-center gap-1.5">
            <span className={cn('size-3 rounded border', FILL[b].tint)} /> {FILL[b].label}
          </span>
        ))}
      </div>
    </div>
  );
}
