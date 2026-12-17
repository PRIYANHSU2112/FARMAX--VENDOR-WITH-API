import type { StatTone } from '@/components/data/StatTiles';

import type { AgeBand, BookingStatus, Cta, DestinationKey, ObjectiveKey, PlacementCode, ProductionType } from '../types';

export const BOOKING: Record<BookingStatus, { label: string; tone: StatTone }> = {
  DRAFT: { label: 'Draft', tone: 'muted' },
  HELD: { label: 'Seats held', tone: 'info' },
  PENDING_AUTHORIZATION: { label: 'Waiting for authorization', tone: 'warning' },
  PENDING_VALIDATION: { label: 'Creative being checked', tone: 'warning' },
  PENDING_CLINICAL: { label: 'Clinical check', tone: 'warning' },
  RETURNED: { label: 'Returned to you', tone: 'danger' },
  SCHEDULED: { label: 'Scheduled', tone: 'info' },
  LIVE: { label: 'Live', tone: 'success' },
  PAUSED: { label: 'Paused', tone: 'warning' },
  COMPLETED: { label: 'Completed', tone: 'muted' },
  CANCELLED: { label: 'Cancelled', tone: 'muted' },
  REJECTED: { label: 'Rejected', tone: 'danger' },
  RELEASED: { label: 'Seats released', tone: 'muted' },
};

/** States a booking can still be cancelled or moved in. */
export const OPEN: readonly BookingStatus[] = ['HELD', 'PENDING_AUTHORIZATION', 'PENDING_VALIDATION', 'PENDING_CLINICAL', 'RETURNED', 'SCHEDULED'];

export const OBJECTIVE: Record<ObjectiveKey, { label: string; description: string }> = {
  BRAND_AWARENESS: { label: 'Brand awareness', description: 'Make farms know your brand' },
  PRODUCT_PROMOTION: { label: 'Product promotion', description: 'Sell one product and pack' },
  CLEARANCE_PUSH: { label: 'Clearance push', description: 'Move stock on a clearance offer' },
  SALES_CALL: { label: 'Sales calls', description: 'Farms book a call with your team' },
};

export const DESTINATION: Record<DestinationKey, string> = {
  PRODUCT_PAGE: 'Product page',
  BRAND_STORE: 'Brand store',
  CATEGORY_PAGE: 'Category page',
  CLEARANCE_OFFER: 'Clearance offer',
  SALES_CALL: 'Book a Sales Call',
};

export const AGE: Record<AgeBand, string> = {
  AGE_18_30: '18–30',
  AGE_31_45: '31–45',
  AGE_46_60: '46–60',
  AGE_60_PLUS: '60+',
};

export const PRODUCTION: Record<ProductionType, string> = {
  LAYER: 'Layer',
  BROILER: 'Broiler',
  BROILER_BREEDER: 'Broiler breeder',
  LAYER_BREEDER: 'Layer breeder',
  HATCHERY: 'Hatchery',
  FEED_MILL: 'Feed mill',
  BACKYARD: 'Backyard',
};

export const PLACEMENT: Record<PlacementCode, string> = {
  P1_HOME_HERO: 'Home hero banner',
  P2_CATEGORY_BANNER: 'Category banner',
  P3_SPONSORED_PRODUCT: 'Sponsored product',
  P4_FEED_CARD: 'Feed card',
  P5_INTERSTITIAL: 'Interstitial',
  P6_CLEARANCE: 'Clearance strip',
  P7_MESSAGING: 'Messaging',
};

export const CTA: Record<Cta, string> = {
  VIEW_PRODUCT: 'View product',
  SHOP_NOW: 'Shop now',
  BOOK_A_CALL: 'Book a call',
  SEE_OFFER: 'See offer',
};

export const CREATIVE: Record<'DRAFT' | 'READY', { label: string; tone: StatTone }> = {
  DRAFT: { label: 'Draft', tone: 'muted' },
  READY: { label: 'Checks passed', tone: 'success' },
};

/** The four steps of Book Ad Slot (V-15 → V-17b). */
export const BOOK_STEPS = [
  { label: 'Objective & audience', path: '/ads/book' },
  { label: 'Placement & dates', path: '/ads/book/placement' },
  { label: 'Creative & destination', path: '/ads/book/creative' },
  { label: 'Review & pay', path: '/ads/book/pay' },
] as const;

/** Link to a step of the wizard for one draft booking. */
export const stepUrl = (step: number, bookingId: string) => `${BOOK_STEPS[step]?.path ?? '/ads/book'}?booking=${encodeURIComponent(bookingId)}`;

/** Indian scripts are not allowed in ad text (English layers only). */
export const hasIndicScript = (text: string) => /[ऀ-෿]/.test(text);
