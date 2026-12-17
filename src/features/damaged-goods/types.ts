import type { Decimal, IsoDateTime } from '@/api/types';

/* V-12a from warehouse-service (D-79 P7). Incidents are raised by warehouse staff. */

/** Damaged units waiting for, or showing, the vendor's election (BL-17, API #100). */
export interface DamageCase {
  incidentId: string;
  units: number;
  returnFreight: Decimal;
  destructionFee: Decimal;
  election: 'RETURN' | 'DESTROY' | null;
  settlementEffect?: string;
}

export type IncidentStatus = 'AWAITING_ELECTION' | 'RETURN_CHOSEN' | 'DESTROY_CHOSEN' | 'CLOSED';

/** GET /vendor/damage-incidents (API #98). */
export interface IncidentRow {
  incidentId: string;
  incidentNo: string;
  /** The receiving (consignment) it came from; null for damage found in storage. */
  consignmentId: string | null;
  item: string;
  batch: string | null;
  value: Decimal;
  units: number;
  /** Who pays: vendor (inbound), FarmX (in storage), carrier. */
  responsibility: 'VENDOR' | 'FARMX' | 'CARRIER';
  /** "Debited ₹4,200 from the next payout" */
  settlementEffect: string;
  status: IncidentStatus;
  /** Cancelled by FarmX (shown as CLOSED). */
  cancelled: boolean;
  electedAt: IsoDateTime | null;
  /** Return / write-off document once FarmX carries out the choice. */
  dispositionNo: string | null;
  executedAt: IsoDateTime | null;
  reportedAt: IsoDateTime;
  version: number;
}

/** GET /vendor/damage-incidents/{id} (API #99). */
export interface IncidentDetail extends IncidentRow, Omit<DamageCase, 'incidentId' | 'units' | 'settlementEffect'> {
  /** Photos and logger readings are kept by the warehouse: [] with evidenceStatus NOT_AVAILABLE for now. */
  photos: { url: string; takenAt: IsoDateTime; lat: number | null; lng: number | null; capturedBy: string }[];
  logger: { at: IsoDateTime; tempC: number }[];
  evidenceCount: number;
  evidenceStatus: 'NOT_AVAILABLE';
  note: string | null;
}
