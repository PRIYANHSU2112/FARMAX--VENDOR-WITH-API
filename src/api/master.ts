/**
 * Master data the forms use: GET /master/product-categories (API #17), /master/document-types (#18),
 * /master/territories (#19), /master/reason-codes (#20). No schema is documented: confirm with the backend.
 */
export interface MasterItem {
  code: string;
  label: string;
  /** Document types: required for every vendor, or only for some categories (drug licence). */
  mandatory?: boolean;
  kind?: 'DOCUMENT' | 'CERTIFICATION';
  /** Territories (#19): null = a FarmX territory (code = farm territory code); a mandal names its territory. */
  parent?: string | null;
  /** Territories: district name. */
  district?: string | null;
}
