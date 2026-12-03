import { BestOffer, SupplierOffer } from '../types';

export function selectBestOffers(offers: SupplierOffer[]): BestOffer[] {
  const bestByName = new Map<string, BestOffer>();

  for (const offer of offers) {
    const key = offer.name.trim().toLowerCase();
    const current = bestByName.get(key);
    if (!current || offer.price < current.price) {
      bestByName.set(key, {
        name: offer.name,
        price: offer.price,
        supplier: offer.supplier,
        commissionPct: offer.commissionPct,
      });
    }
  }

  return [...bestByName.values()].sort((a, b) => a.price - b.price);
}
