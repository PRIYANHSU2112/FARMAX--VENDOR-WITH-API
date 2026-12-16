import { describe, expect, it } from 'vitest';

import type { CatalogueRow } from '@/features/catalogue/types';

import { productOptions, tierFor, topTerritories } from './labels';

const TIERS = [
  { minQty: 10, price: '90.00' },
  { minQty: 1, price: '100.00' },
  { minQty: 50, price: '80.00' },
];

describe('locked tier price', () => {
  it('has no price below the first tier', () => expect(tierFor(0, TIERS)).toBeNull());
  it('picks the highest tier reached, at the boundary too', () => {
    expect(tierFor(9, TIERS)).toEqual({ minQty: 1, price: 100 });
    expect(tierFor(10, TIERS)).toEqual({ minQty: 10, price: 90 });
    expect(tierFor(500, TIERS)).toEqual({ minQty: 50, price: 80 });
  });
});

describe('filter options', () => {
  it('lists each product once and only top-level territories', () => {
    const row = (itemId: string, productId: string, name: string) => ({ itemId, productId, name }) as CatalogueRow;
    expect(productOptions([row('v1', 'p1', 'ND live'), row('v2', 'p1', 'ND live'), row('v3', 'p2', 'IBD')])).toEqual([
      { value: 'p1', label: 'ND live' },
      { value: 'p2', label: 'IBD' },
    ]);
    expect(topTerritories([{ code: 'ELR', label: 'Eluru', parent: null }, { code: 'ELR-01', label: 'Pedavegi', parent: 'ELR' }])).toEqual([{ value: 'ELR', label: 'Eluru' }]);
    expect(topTerritories(undefined)).toEqual([]);
  });
});
