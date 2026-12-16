import type { IsoDateTime } from '@/api/types';

/* vendor-service D-79 P5 (#42–46). */

/** GET /vendor/product-info/uploads (API #44), POST …/uploads (API #43). */
export interface UploadRow {
  uploadId: string;
  fileName: string;
  format: 'CSV' | 'XLSX';
  uploadedAt: IsoDateTime;
  /** Portal user name ('Team member' when unknown). */
  uploadedBy: string;
  status: 'VALIDATING' | 'DONE' | 'FAILED';
  failReason: string | null;
  /** Price, unknown and repeated columns that were not read. */
  ignoredColumns: string[];
  rowsTotal: number;
  /** Good + approved rows. */
  rowsGood: number;
  rowsWaiting: number;
  rowsApproved: number;
  rowsRejected: number;
  version: number;
}

/** One product line of the file with its field errors; APPROVED / REJECTED are FarmX decisions. */
export interface ValidationRow {
  rowId: string;
  rowNo: number;
  product: string;
  state: 'GOOD' | 'WAITING' | 'APPROVED' | 'REJECTED';
  values: Record<string, string>;
  errors: { field: string; message: string }[];
  decisionNote: string | null;
  decidedAt: IsoDateTime | null;
  version: number;
}

/** GET /vendor/product-info/uploads/{id} (API #45). */
export interface UploadDetail extends UploadRow {
  rows: ValidationRow[];
}
