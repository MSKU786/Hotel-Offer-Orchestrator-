import { describe, expect, it } from 'vitest';
import { selectBestOffers } from './dedupe';
import { SupplierOffer } from '../types';

const offer = (name: string, price: number, supplier: string, commissionPct = 10): SupplierOffer => ({
  name,
  price,
  supplier,
  commissionPct,
});

describe('selectBestOffers', () => {
  it('picks the cheaper offer when a hotel appears in both suppliers', () => {
    const result = selectBestOffers([
      offer('Holtin', 6000, 'Supplier A', 10),
      offer('Holtin', 5340, 'Supplier B', 20),
    ]);
    expect(result).toEqual([{ name: 'Holtin', price: 5340, supplier: 'Supplier B', commissionPct: 20 }]);
  });

  it('keeps a hotel returned by only one supplier', () => {
    const result = selectBestOffers([offer('Marriat', 4800, 'Supplier B', 18)]);
    expect(result).toEqual([{ name: 'Marriat', price: 4800, supplier: 'Supplier B', commissionPct: 18 }]);
  });

  it('dedupes by name case-insensitively', () => {
    const result = selectBestOffers([offer('Radison', 5900, 'Supplier A'), offer('radison', 6100, 'Supplier B')]);
    expect(result).toHaveLength(1);
    expect(result[0].price).toBe(5900);
  });

  it('returns results sorted by ascending price', () => {
    const result = selectBestOffers([
      offer('Tajs', 7000, 'Supplier A'),
      offer('Marriat', 4800, 'Supplier B'),
      offer('Radison', 5900, 'Supplier A'),
    ]);
    expect(result.map((r) => r.name)).toEqual(['Marriat', 'Radison', 'Tajs']);
  });

  it('returns an empty list for no offers', () => {
    expect(selectBestOffers([])).toEqual([]);
  });
});
