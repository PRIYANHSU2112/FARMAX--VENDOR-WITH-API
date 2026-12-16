import type { Decimal, IsoDateTime } from '@/api/types';

/* V-10a / V-10b from warehouse-service (D-79 P7). Ladder fields stay null until liquidation (P8). */

/** Traffic light of shelf life left; EXPIRED stock is blocked from sale. */
export type Tier = 'GREEN' | 'AMBER' | 'RED' | 'EXPIRED';

/** GET /vendor/expiry/summary (API #87). */
export interface ExpirySummary {
  tiers: { tier: Tier; value: Decimal; units: number; batches: number }[];
  projectedWriteOff: Decimal;
  /** "Q3 FY 2026-27" */
  quarter: string;
  /** How the projection is made. */
  basis: string;
}

/** GET /vendor/expiry/batches (API #88). */
export interface ExpiryBatch {
  batchId: string;
  item: string;
  pack: string | null;
  batch: string;
  node: string;
  nodeId: string;
  expiresOn: string | null;
  units: number;
  shelfLifeLeftPct: number;
  daysLeft: number;
  tier: Tier;
  /** Step on the vendor's agreed discount ladder; null = not on the ladder yet. */
  ladderStep: number | null;
  discountPct: number | null;
  weeklyOfftake: number;
  projectedWriteOff: Decimal;
}

/** GET /vendor/expiry/six-month-unsold (API #89). */
export interface UnsoldLot {
  lotId: string;
  item: string;
  sku: string | null;
  batch: string;
  node: string;
  receivedAt: IsoDateTime;
  ageDays: number;
  windowDays: number;
  day150At: string;
  day180At: string | null;
  units: number;
  value: Decimal;
  storageAccrued: Decimal;
  /** false = no storage rate set yet (accrued shows 0). */
  storageRateSet: boolean;
}

/** GET /vendor/expiry/expired (API #90). */
export interface ExpiredStock {
  batchId: string;
  item: string;
  batch: string;
  node: string;
  expiredOn: string | null;
  units: number;
  value: Decimal;
  status: 'BLOCKED' | 'AWAITING_DISPOSITION' | 'DISPOSED';
}
