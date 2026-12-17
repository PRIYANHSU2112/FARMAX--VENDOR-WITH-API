import type { IsoDateTime } from '@/api/types';

/* vendor-service D-79 P4 (#108–111). */

/** GET /vendor/scorecard (API #108). */
export interface Scorecard {
  /** "Nov 2026"; null until the first monthly rollup. */
  period: string | null;
  month: string | null;
  grade: 'A' | 'B' | 'C' | 'D' | null;
  score: number | null;
  measures: {
    key: string;
    label: string;
    /** null = nothing to measure that month. */
    value: number | null;
    target: number;
    unit: '%' | 'days' | 'hours' | 'count';
    higherIsBetter: boolean;
    /** Last six months, oldest first (null = no data). */
    trend: (number | null)[];
  }[];
  actions: { actionId: string; measure: string; action: string; impact: string; link: string | null }[];
}

export type LicenceBand = 'OK' | 'D90' | 'D60' | 'D30' | 'EXPIRED';

/** GET /vendor/licences (API #109). */
export interface Licence {
  licenceId: string;
  type: string;
  label: string;
  number: string;
  expiresOn: string;
  daysLeft: number;
  band: LicenceBand;
  categoryIds: string[];
  /** null = the catalogue / ads did not answer in time. */
  dependentListings: number | null;
  /** Listings no other supplier covers. */
  listingsAtRisk: number | null;
  dependentAds: number | null;
  suspended: boolean;
  /** Renewal sent (API #110) and waiting for FarmX. */
  renewal: 'NONE' | 'SUBMITTED' | 'REJECTED';
  /** Why FarmX did not accept the last renewal. */
  renewalNote: string | null;
}

/** GET /vendor/licences/registry-checks (API #111). */
export interface RegistryCheck {
  checkId: string;
  check: string;
  source: string;
  result: 'PASS' | 'FAIL' | 'PENDING';
  checkedAt: IsoDateTime;
}
