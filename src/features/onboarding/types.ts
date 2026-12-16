import type { IsoDateTime } from '@/api/types';

/* Public onboarding (Design Book p4–p5), vendor-service `/v1/vendor-applications` (D-79). */

export interface ApplicationDraft {
  companyName: string;
  registeredAddress: string;
  companyEmail: string;
  gstin: string;
  contactName: string;
  contactEmail: string;
  /** 10 digits (stored +91…). */
  mobile: string;
  /** Catalogue category ids (#17 `code`). */
  categories: string[];
}

export type ApplicationStatus = 'DRAFT' | 'ABANDONED' | 'SUBMITTED' | 'IN_REVIEW' | 'RETURNED' | 'APPROVING' | 'APPROVED' | 'REJECTED';

/** #21 / #23: the application of the applicant session. */
export interface ApplicationView extends ApplicationDraft {
  applicationId: string;
  applicationNo: string;
  status: ApplicationStatus;
  signatoryName: string | null;
  /** "XXXX XXXX 1234": only the last 4 digits are ever stored. */
  aadhaarMasked: string | null;
  mobileVerified: boolean;
  mobileVerifiedAt: IsoDateTime | null;
  documents: UploadedDocument[];
  certifications: Certification[];
  /** Mandatory documents / licences for the chosen categories (master #18). */
  required: { key: string; label: string; kind: string; requiresExpiry: boolean }[];
  /** What still blocks submit. */
  missing: string[];
  canSubmit: boolean;
  returnNote: string | null;
  submittedAt: IsoDateTime | null;
  previousId: string | null;
  version: number;
}

/** #28: a stored KYC file (no OCR: a FarmX reviewer reads it and may flag a problem). */
export interface UploadedDocument {
  docId: string;
  type: string;
  label: string | null;
  fileName: string;
  /** UPLOADED = waiting for review. */
  status: 'UPLOADED' | 'ACCEPTED' | 'RETURNED';
  /** "Pages 2 and 3 are missing". */
  problem: string | null;
  returnReason: string | null;
  uploadedAt: IsoDateTime;
}

export type StageState = 'done' | 'current' | 'todo' | 'paused' | 'failed';

/** #32 (the session names the application). */
export interface ApplicationTrack {
  applicationId: string;
  applicationNo: string;
  status: 'DRAFT' | 'IN_REVIEW' | 'PAUSED' | 'REJECTED' | 'APPROVED';
  rawStatus: ApplicationStatus;
  stages: { label: string; state: StageState; at: IsoDateTime | null; note: string | null }[];
  registryChecks: { check: string; source: string; result: 'PASS' | 'FAIL' | 'PENDING'; checkedAt: IsoDateTime | null }[];
  returned: { docId: string; document: string; reason: string }[];
  returnNote: string | null;
  decisionReason: string | null;
}

/** #30: licence / certification with its validity; a badge once FarmX accepts it. */
export interface Certification {
  certId: string;
  type: string;
  label: string;
  number: string | null;
  fileName: string;
  validUntil: string | null;
  verified: boolean;
  status: string;
  returnReason: string | null;
}

/** Master #18 row (vendor route adds `code` = key). */
export interface DocumentType {
  code: string;
  label: string;
  kind: 'DOCUMENT' | 'LICENCE' | 'CERTIFICATION';
  categoryIds: string[];
  mandatory: boolean;
  requiresExpiry: boolean;
}

/** Master #17 row. */
export interface CategoryItem {
  code: string;
  label: string;
  parent: string | null;
  depth: number;
}
