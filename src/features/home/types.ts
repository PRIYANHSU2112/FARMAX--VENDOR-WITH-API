import type { Decimal, IsoDateTime } from '@/api/types';
import type { PositionPart } from '@/components/data/positionStates';
import type { CountKey } from '@/config/navigation';

/**
 * GET /v1/vendor/dashboard (API #36, vendor-service D-79 P10). A section the user may not see, or
 * that did not answer in time, is null and named in `unavailable`. Money = rupees as text.
 */
export interface DashboardView {
  /** Data is live up to this instant. */
  asOf: IsoDateTime;
  position: PositionPart[] | null;
  settlement: {
    settledToday: Decimal;
    inTodaysRun: Decimal;
    /** Ads and fees taken from payouts. */
    deductions: Decimal;
    nextPayout: { at: IsoDateTime; amount: Decimal; account: string | null } | null;
    /** e.g. "4:00 pm": when today's payout run closes. */
    runClosesAt: IsoDateTime | null;
  } | null;
  ads: {
    walletBalance: Decimal;
    liveBookings: number;
    /** Next premium dates of the P1 home hero slot. */
    nextPremium: { date: string; placement: string; fare: Decimal; free: boolean }[];
  } | null;
  flagged: { batchId: string; sku: string; batch: string; daysToExpiry: number; tool: string }[] | null;
  leads: { leadId: string; farm: string; score: string; territory: string; slaDueAt: IsoDateTime }[] | null;
  licences: { licenceId: string; name: string; expiresOn: string; daysLeft: number }[] | null;
  stockByNode: { nodeId: string; node: string; units: number; value: Decimal; fillPercent: number | null; cold: boolean | null }[] | null;
  expiry: { tier: 'safe' | 'tier1' | 'tier2' | 'tier3'; value: Decimal }[] | null;
  projectedWriteOff: Decimal | null;
  offtake: { month: string; thisYear: number; lastYear: number }[] | null;
  counts?: Partial<Record<CountKey, number>>;
  unavailable?: Partial<Record<string, 'NOT_PERMITTED' | 'NOT_AVAILABLE'>>;
}
