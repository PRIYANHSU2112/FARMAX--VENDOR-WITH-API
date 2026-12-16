import type { OpKey } from '@/api/ops';
import type { PageMeta } from '@/api/types';

/**
 * Helpers of the sample data (demo mode only, see src/demo/index.ts). Dates are relative to today so
 * it never looks stale.
 */

/** What a demo endpoint receives: path params, query and body of the screen's call. */
export interface In {
  params: Record<string, string>;
  query: Record<string, unknown>;
  body: Record<string, unknown>;
}

/** An answer with paging meta or a file name; anything else a handler returns is the `data`. */
export class Answer {
  constructor(
    readonly data: unknown,
    readonly meta?: PageMeta,
    readonly fileName?: string,
  ) {}
}

const DAY = 86_400_000;
const NOW = Date.now();

/** ISO date-time `days` from now (negative: past) at a stable local time. */
export const at = (days: number, hour = 10, minute = 0) => {
  const d = new Date(NOW + days * DAY);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};
/** ISO date-time `minutes` from now. */
export const inMinutes = (minutes: number) => new Date(NOW + minutes * 60_000).toISOString();
/** Demo answers by documented endpoint. */
export type Handlers = Partial<Record<OpKey, (input: In) => unknown>>;
