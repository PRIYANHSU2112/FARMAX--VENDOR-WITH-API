import type { Decimal, IsoDateTime } from '@/api/types';

/* vendor-service D-79 P5 (#48–56): product facts from product-service, checks kept by vendor-service. */

export type ItemState = 'NEW' | 'CHANGED' | 'WAITING' | 'VERIFIED' | 'WAIVED';

/** GET /vendor/catalogue/items (API #48). */
export interface CatalogueRow {
  itemId: string;
  /** Product of the pack (several packs share one product). */
  productId: string;
  name: string;
  pack: string;
  brand: string;
  categoryId: string;
  category: string | null;
  /** Listing status in the FarmX catalogue (DRAFT … PUBLISHED). */
  listing: string;
  state: ItemState;
  changedAt: IsoDateTime;
  openCorrections: number;
}

export interface ItemField {
  key: string;
  label: string;
  value: string | null;
  /** Vendor file, FarmX content team, lab report… */
  source: string;
  state: 'VERIFIED' | 'WAITING' | 'CHANGED';
}

/** GET /vendor/catalogue/items/{id} (API #49). */
export interface CatalogueItem extends CatalogueRow {
  verifiedAt: IsoDateTime | null;
  fields: ItemField[];
  /** Published by FarmX: read-only for the vendor. */
  priceTiers: { label: string; minQty: number; price: Decimal }[];
}

/** GET …/storefront-preview (API #50). */
export interface StorefrontPreview {
  title: string;
  subtitle: string;
  imageUrl: string | null;
  badges: string[];
  highlights: string[];
  priceText: string | null;
  status: string;
}

/** GET/POST …/corrections (API #53, #54). */
export interface Correction {
  correctionId: string;
  fieldKey: string;
  fieldLabel: string;
  currentValue: string | null;
  requested: string;
  reasonCode: string;
  reason: string;
  /** What the vendor wrote with the request. */
  comment: string | null;
  hasEvidence: boolean;
  status: 'OPEN' | 'APPROVED' | 'REJECTED';
  createdAt: IsoDateTime;
  decidedAt: IsoDateTime | null;
  /** FarmX decision note. */
  note: string | null;
}

/** GET …/versions (API #55). */
export interface ItemVersion {
  version: number;
  by: string;
  what: string;
  source: string;
  at: IsoDateTime;
  /** Fields changed in this version. */
  fields: number;
}

/** GET …/versions/{v}/diff (API #56). */
export interface VersionDiff {
  version: number;
  what: string;
  at: IsoDateTime;
  changes: { field: string; before: string | null; after: string | null }[];
}

