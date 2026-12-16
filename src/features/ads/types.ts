import type { Decimal, IsoDateTime } from '@/api/types';

/* Ads module V-15 to V-21: the answers of ads-service /v1/vendor/ads (D-73), as the backend sends them. */

export type PlacementCode =
  | 'P1_HOME_HERO'
  | 'P2_CATEGORY_BANNER'
  | 'P3_SPONSORED_PRODUCT'
  | 'P4_FEED_CARD'
  | 'P5_INTERSTITIAL'
  | 'P6_CLEARANCE'
  | 'P7_MESSAGING';
export type ObjectiveKey = 'BRAND_AWARENESS' | 'PRODUCT_PROMOTION' | 'CLEARANCE_PUSH' | 'SALES_CALL';
export type DestinationKey = 'SALES_CALL' | 'PRODUCT_PAGE' | 'BRAND_STORE' | 'CATEGORY_PAGE' | 'CLEARANCE_OFFER';
export type AgeBand = 'AGE_18_30' | 'AGE_31_45' | 'AGE_46_60' | 'AGE_60_PLUS';
export type ProductionType = 'LAYER' | 'BROILER' | 'BROILER_BREEDER' | 'LAYER_BREEDER' | 'HATCHERY' | 'FEED_MILL' | 'BACKYARD';
export type Cta = 'VIEW_PRODUCT' | 'SHOP_NOW' | 'BOOK_A_CALL' | 'SEE_OFFER';

export interface Wallet {
  advertiserId: string;
  cash: Decimal;
  cashPaise: number;
  bonus: Decimal;
  bonusPaise: number;
  closed: boolean;
  closedAt: IsoDateTime | null;
  updatedAt: IsoDateTime | null;
}

/** GET /vendor/ads/overview (API #120). */
export interface AdsOverview {
  month: string;
  spend: Decimal;
  bookings: { total: number; live: number; paused: number; inReview: number; returned: number; scheduled: number };
  wallet: Wallet;
  averageDailySpend: Decimal;
  runwayDays: number | null;
  nextOpenDays: { placementCode: PlacementCode; days: { day: string; fare: Decimal | null; seatsLeft: number | null }[]; reason: string | null }[];
}

/** GET /vendor/ads/objectives (API #121). */
export interface Objective {
  objective: ObjectiveKey;
  available: boolean;
  reason: string | null;
  needs: string[];
  destinations: DestinationKey[];
}

/** GET /vendor/ads/eligible-products (API #122): own products only. */
export interface EligibleProduct {
  id: string;
  name: string;
  categoryId: string;
  brand: { id: string; name: string };
  isPrescriptionRequired: boolean;
  imageUrl: string | null;
  variants: { id: string; name: string; isB2cEligible: boolean; isActive: boolean; availability: { inStock: boolean } }[];
}

/** GET /vendor/ads/territories: districts and their mandals for the audience picker. */
export interface Territory {
  code: string;
  name: string;
  districtName: string;
  mandals: { mandalKey: string; name: string }[];
}

export interface Audience {
  territoryCodes: string[];
  mandalKeys: string[];
  pinCodes: string[];
  ageBands: AgeBand[];
  productionTypes: ProductionType[];
  includeB2c: boolean;
}

/** POST /vendor/ads/audience/estimate (API #126). Below `minimum` farms a booking is blocked. */
export interface AudienceEstimate {
  farms: number | null;
  minimum: number;
  fewerThanMinimum: boolean;
  bookable: boolean;
  mandals: { mandalKey: string; name: string; farms: number | null }[];
  startingFare: { placementCode: PlacementCode; fare: Decimal };
  suggestions: { action: string; farms: number }[];
  b2c: { allowed: boolean; reason: string | null };
}

export type BookingStatus =
  | 'DRAFT'
  | 'HELD'
  | 'PENDING_AUTHORIZATION'
  | 'PENDING_VALIDATION'
  | 'PENDING_CLINICAL'
  | 'RETURNED'
  | 'SCHEDULED'
  | 'LIVE'
  | 'PAUSED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REJECTED'
  | 'RELEASED';

export interface BookingMoney {
  subtotal: Decimal;
  launchDiscount: Decimal;
  bonusUsed: Decimal;
  taxable: Decimal;
  cgst: Decimal;
  sgst: Decimal;
  igst: Decimal;
  total: Decimal;
  totalPaise: number;
  refunded: Decimal;
  bonusRefunded: Decimal;
}

/** One booking (API #123, #124, #136 …). */
export interface Booking {
  id: string;
  bookingNo: string;
  campaignId: string;
  objective: ObjectiveKey;
  productId: string | null;
  variantId: string | null;
  categoryId: string | null;
  brandId: string | null;
  audience: Audience & { farms: number | null; seatMandals: string[] };
  placementCode: PlacementCode;
  days: string[];
  startDate: string | null;
  endDate: string | null;
  creativeId: string | null;
  needsClinical: boolean;
  destination: DestinationKey;
  status: BookingStatus;
  statusReason: string | null;
  holdExpiresAt: IsoDateTime | null;
  review: { returnCodes: string[]; returnCount: number; slaDueAt: IsoDateTime | null };
  serving: { pauseCauses: string[]; dateChangeUsed: boolean; liveAt: IsoDateTime | null };
  money: BookingMoney;
  paidVia: 'WALLET' | 'RAZORPAY';
  paidAt: IsoDateTime | null;
  invoiceId: string | null;
  version: number;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}

/** GET /vendor/ads/bookings/{id} (API #137). */
export interface BookingDetail extends Booking {
  slotDays: { day: string; fare: Decimal; discount: Decimal; status: 'HELD' | 'SOLD'; credited: boolean }[];
  timeline: {
    id: string;
    at: IsoDateTime;
    action: string;
    fromStatus: BookingStatus;
    toStatus: BookingStatus;
    note: string | null;
    codes: string[];
    suggestedText: string | null;
  }[];
  documents: { id: string; number: string; kind: 'INVOICE' | 'CREDIT_NOTE'; total: Decimal; issuedAt: IsoDateTime; reason: string | null }[];
}

/** GET /vendor/ads/placements (API #127). */
export interface Placement {
  code: PlacementCode;
  name: string;
  description: string;
  scope: 'MANDAL' | 'CATEGORY';
  formats: string[];
  status: 'ACTIVE' | 'PAUSED' | 'LATER';
  statusReason: string | null;
  baseFare: Decimal | null;
  capacityPerDay: number | null;
}

export type FillTag = 'STANDARD' | 'SAVER' | 'FLEX' | 'LAST_SLOTS';

/** GET /vendor/ads/placements/{code}/calendar?month=&bookingId= (API #128). */
export interface PlacementCalendar {
  placementCode: PlacementCode;
  month: string;
  audienceFarms: number;
  mandals: number;
  days: { day: string; available: boolean; reason: string | null; seatsLeft: number | null; fillTag: FillTag; fare: Decimal | null; launchDiscount: Decimal | null }[];
}

/** POST /vendor/ads/fare-quote (API #129). */
export interface FareQuote {
  placementCode: PlacementCode;
  audienceFarms: number;
  fullDays: string[];
  days: { day: string; fare: Decimal; launchDiscount: Decimal; fillTag: FillTag; season: 'NORMAL' | 'LEAN' | 'PEAK'; leadDays: number; lastMinute: boolean }[];
  money: Omit<BookingMoney, 'refunded' | 'bonusRefunded'>;
}

/** GET /vendor/ads/bookings/{id}/destinations (API #131). */
export interface Destination {
  destination: DestinationKey;
  selected: boolean;
  available: boolean;
  reason: string | null;
  needs: string | null;
}

/** GET /vendor/ads/bookings/{id}/review (API #133). */
export interface ReviewSummary {
  booking: Booking;
  wallet: { cash: Decimal; bonus: Decimal };
  payFromWallet: { possible: boolean; shortBy: Decimal };
  problems: string[];
}

/** Razorpay order of ads-service (API #134 / #157). */
export interface AdCheckout {
  adPaymentId: string;
  paymentId: string;
  paymentNo: string;
  status: string;
  provider: string;
  keyId: string;
  providerOrderId: string | null;
  amountPaise: number;
  amount: Decimal;
  currency: string;
  expiresAt: IsoDateTime;
}

/** POST /vendor/ads/bookings/{id}/pay (API #134): a Razorpay checkout unless paid from the wallet. */
export interface PayStart {
  booking: Booking;
  checkout?: AdCheckout;
}

/** GET /vendor/ads/bookings/{id}/refund-quote (API #139). */
export interface RefundQuote {
  refund: Decimal;
  bonusBack: Decimal;
  to: 'WALLET';
  allowed: boolean;
  tier: 'EARLY' | 'LATE' | 'NONE';
  percent: number;
  releaseDays: string[];
}

export type TemplateCode = 'HERO_PRODUCT' | 'COLD_CHAIN_VACCINE' | 'NEW_PACK_SIZE' | 'TIER_PRICE' | 'BOOK_A_CALL';

/** GET /vendor/ads/creatives/templates (API #143). */
export interface TemplateSet {
  templates: { code: TemplateCode; name: string; description: string; ctas: Cta[] }[];
  placements: { placementCode: string; upload: boolean; width: number | null; height: number | null; video: boolean }[];
  limits: { imageMaxBytes: number; videoMaxBytes: number; videoMaxSeconds: number; textDensityMax: number };
  returnCodes: { code: string; label: string }[];
}

/** GET/PUT /vendor/ads/brand-kit (API #144, #145). */
export interface BrandKit {
  logoUrl: string | null;
  colors: string[];
  fonts: string[];
}

export interface Rendition {
  url: string;
  key: string;
  width: number;
  height: number;
  bytes: number;
}

export interface PrecheckResult {
  check: string;
  passed: boolean;
  code: string;
  fix: string | null;
  detail: string | null;
  matches: { term: string; suggestion: string | null }[];
}

/** One creative (API #147–#152). */
export interface Creative {
  id: string;
  name: string;
  source: 'STUDIO' | 'UPLOAD';
  templateCode: TemplateCode | null;
  format: 'IMAGE' | 'VIDEO';
  productId: string | null;
  variantId: string | null;
  layers: { headline: string; subline: string | null; cta: Cta; textBoxes: { x: number; y: number; w: number; h: number }[] };
  renditions: Partial<Record<PlacementCode, Rendition>>;
  precheck: PrecheckResult[];
  precheckAt: IsoDateTime | null;
  status: 'DRAFT' | 'READY';
  needsClinical: boolean;
  version: number;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}

/** GET /vendor/ads/campaigns (API #153). */
export interface Campaign {
  id: string;
  name: string;
  objective: ObjectiveKey;
  bookings: number;
  statuses: Record<string, number>;
  spend: Decimal;
  impressions: number;
  orders: number;
  gmv: Decimal;
  roas: number | null;
  createdAt: IsoDateTime;
}

/** GET /vendor/ads/campaigns/{id} (API #154). */
export interface CampaignDetail extends Omit<Campaign, 'bookings'> {
  bookings: (Booking & { serving: Booking['serving'] & { conditions: Record<string, unknown> } })[];
}

/** GET /vendor/ads/wallet/ledger (API #156). */
export interface LedgerRow {
  id: string;
  kind: 'TOP_UP' | 'BONUS' | 'BOOKING' | 'REFUND' | 'CREDIT' | 'RELEASE' | 'PAYOUT' | 'BONUS_FORFEITED';
  bucket: 'BONUS' | 'CASH';
  amount: Decimal;
  cashAfter: Decimal;
  bonusAfter: Decimal;
  bookingId: string | null;
  invoiceId: string | null;
  reason: string | null;
  createdAt: IsoDateTime;
}

/** POST /vendor/ads/wallet/topups (API #157) and its verify (API #158). */
export interface TopUp {
  id: string;
  amount: Decimal;
  status: string;
  bonus: Decimal;
  expiresAt: IsoDateTime;
  checkout: AdCheckout;
}

interface Slice {
  impressions: number;
  farms: number;
  ctr: number | null;
  salesCalls: number;
  orders: number;
  gmv: Decimal;
  spend: Decimal;
  roas: number | null;
}

/** GET /vendor/ads/performance/summary · funnel · by-territory (API #160–#162): one answer. */
export interface Performance {
  from: string;
  to: string;
  impressions: number;
  uniqueFarms: number;
  frequency: number | null;
  frequencyCap: number;
  clicks: number;
  ctr: number | null;
  leads: number;
  orders: number;
  gmv: Decimal;
  roas: number | null;
  spend: Decimal;
  creditedDays: number;
  credited: Decimal;
  change: { impressionsPct: number | null; ctrPoints: number | null };
  steps: { step: string; count: number }[];
  weekly: { weekStart: string; gmv: Decimal; spend: Decimal; orders: number; roas: number | null }[];
  /** Mandals or production types under this many farms are hidden. */
  minFarms: number;
  mandals: (Slice & { mandalKey: string; territoryCode: string; mandal: string })[];
  hiddenMandals: number;
  productionTypes: (Slice & { productionType: string })[];
  hiddenProductionTypes: number;
}
