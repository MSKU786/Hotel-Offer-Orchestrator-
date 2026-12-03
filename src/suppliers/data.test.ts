import { describe, expect, it } from 'vitest';
import { getSupplierHotels } from './data';

describe('getSupplierHotels', () => {
  it('returns hotels for a known city', () => {
    expect(getSupplierHotels('A', 'delhi').length).toBeGreaterThan(0);
  });

  it('is case and whitespace insensitive', () => {
    expect(getSupplierHotels('A', '  Delhi ').length).toBe(getSupplierHotels('A', 'delhi').length);
  });

  it('returns an empty list for an unknown city', () => {
    expect(getSupplierHotels('A', 'paris')).toEqual([]);
  });

  it('shares overlapping hotel names between suppliers for delhi', () => {
    const a = getSupplierHotels('A', 'delhi').map((h) => h.name);
    const b = getSupplierHotels('B', 'delhi').map((h) => h.name);
    const overlap = a.filter((name) => b.includes(name));
    expect(overlap).toContain('Holtin');
    expect(overlap).toContain('Radison');
  });
});
