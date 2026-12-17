import type { StatTone } from '@/components/data/StatTiles';

import type { MatchState, PoStatus, QuotationStatus } from '../types';

export const QUOTATION: Record<QuotationStatus, { label: string; tone: StatTone }> = {
  DRAFT: { label: 'Draft', tone: 'muted' },
  SUBMITTED: { label: 'Submitted', tone: 'info' },
  ACCEPTED: { label: 'Accepted', tone: 'success' },
  RETURNED: { label: 'Returned to you', tone: 'warning' },
  REJECTED: { label: 'Rejected', tone: 'danger' },
  WITHDRAWN: { label: 'Withdrawn', tone: 'muted' },
  EXPIRED: { label: 'Expired', tone: 'muted' },
};

export const PO: Record<PoStatus, { label: string; tone: StatTone }> = {
  PREPARING: { label: 'Being prepared', tone: 'muted' },
  AWAITING_APPROVAL: { label: 'Awaiting approval', tone: 'warning' },
  APPROVED: { label: 'Approved', tone: 'info' },
  DISPATCHED: { label: 'Dispatched', tone: 'primary' },
  PARTIALLY_RECEIVED: { label: 'Partly received', tone: 'primary' },
  RECEIVED: { label: 'Received', tone: 'success' },
  CLOSED: { label: 'Closed', tone: 'muted' },
  REJECTED: { label: 'Rejected', tone: 'danger' },
  CANCELLED: { label: 'Cancelled', tone: 'danger' },
};

export const MATCH: Record<MatchState, { label: string; tone: StatTone }> = {
  WAITING: { label: 'Waiting', tone: 'muted' },
  MATCHED: { label: 'Matched', tone: 'success' },
  WITHIN_TOLERANCE: { label: 'Within tolerance', tone: 'info' },
  VARIANCE: { label: 'Variance', tone: 'danger' },
};
