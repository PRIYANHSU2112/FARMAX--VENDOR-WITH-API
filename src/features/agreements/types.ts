import type { Decimal, IsoDateTime } from '@/api/types';

/** vendor-service D-79 P4 (#37–41). SENT = waiting for you; ACCEPTED = FarmX to countersign. */
export type AgreementStatus = 'SENT' | 'ACCEPTED' | 'ACTIVE' | 'DECLINED' | 'EXPIRED' | 'TERMINATED' | 'SUPERSEDED';

/** GET /vendor/agreements (API #37). */
export interface AgreementCard {
  agreementId: string;
  agreementNo: string;
  kind: 'EXCLUSIVITY' | 'DISTRIBUTION' | 'CONSIGNMENT';
  title: string;
  status: AgreementStatus;
  termStart: string;
  termEnd: string;
  renewalDate: string | null;
  renewalDue: boolean;
  /** Last day to accept a SENT agreement. */
  acceptBy: string | null;
}

/** GET /vendor/agreements/{id} (API #38). */
export interface AgreementDetail extends AgreementCard {
  clauses: { clauseId: string; heading: string; text: string; risk: boolean }[];
  rates: { rateId: string; item: string; rate: Decimal; unit: string; effectiveFrom: string; effectiveTo: string | null }[];
  /** SHA-256 of the frozen content the acceptance is bound to. */
  contentSha256: string | null;
  acceptedAt: IsoDateTime | null;
  acceptedName: string | null;
  /** Masked mobile the acceptance code went to. */
  acceptedPhone: string | null;
  countersignedAt: IsoDateTime | null;
  declineReason: string | null;
  terminationReason: string | null;
}

/** POST /vendor/agreements/{id}/esign/initiate (API #39): OTP-confirmed acceptance, not Aadhaar e-sign. */
export interface EsignStart {
  txnId: string;
  /** Your masked mobile. */
  sentTo: string;
  expiresIn: number;
}
