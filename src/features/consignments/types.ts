import type { Decimal, IsoDateTime } from '@/api/types';
import type { PositionPart, PositionState } from '@/components/data/positionStates';
import type { DamageCase } from '@/features/damaged-goods/types';

/*
 * V-07a/b from warehouse-service (D-79 P7). A consignment = one posted GRN of the vendor's SOR / JIT
 * goods. Money = rupees as text. `settlement` NOT_AVAILABLE = vendor-service did not answer: every
 * sold unit then shows as not settled.
 */

export type SettlementStatus = 'OK' | 'NOT_AVAILABLE';

/** GET /v1/vendor/consignments/summary (API #69). */
export interface ConsignmentSummary {
  openCount: number;
  position: PositionPart[];
  settlement: SettlementStatus;
  /** Only the newest 500 open consignments are counted. */
  capped: boolean;
}

export type FlagKind = 'new' | 'expiry' | 'damaged' | 'day150';

/** One row of GET /v1/vendor/consignments (API #70). */
export interface ConsignmentRow {
  consignmentId: string;
  /** GRN / receiving number. */
  number: string;
  poNo: string | null;
  node: string;
  receivedAt: IsoDateTime;
  status: 'open' | 'closed';
  value: Decimal;
  units: number;
  position: PositionPart[];
  flags: { kind: FlagKind; label: string }[];
  settlement: SettlementStatus;
}

/** GET /v1/vendor/consignments/{id} (API #71): the consignment and its lines by batch and expiry. */
export interface ConsignmentDetail {
  consignmentId: string;
  number: string;
  poNo: string | null;
  node: string;
  receivedAt: IsoDateTime;
  status: 'open' | 'closed';
  /** One line about the risk shown under the title. */
  risk: string | null;
  position: PositionPart[];
  settlement: SettlementStatus;
  lines: {
    lineId: string;
    item: string;
    pack: string | null;
    batch: string | null;
    expiresOn: string | null;
    received: number;
    settled: number;
    notSettled: number;
    unsold: number;
    flagged: number;
    value: Decimal;
    /** Main state of the line, for the donut filter. */
    state: PositionState;
  }[];
}

/** GET /v1/vendor/consignments/{id}/receipt (API #72). */
export interface ReceiptView {
  number: string;
  poNo: string | null;
  postedAt: IsoDateTime | null;
  expected: number;
  received: number;
  damaged: number;
  short: number;
  lines: { lineId: string; item: string; batch: string | null; expected: number; received: number; damaged: number; short: number }[];
  /** Receiving photos are not shared with vendors yet: [] with photosStatus NOT_AVAILABLE. */
  photos: { url: string; takenAt: IsoDateTime; lat: number | null; lng: number | null }[];
  photosStatus?: 'NOT_AVAILABLE';
  grnUrl: string | null;
  /** Damaged units waiting for, or showing, the vendor's election (API #100); null = none. */
  damage: DamageCase | null;
}
