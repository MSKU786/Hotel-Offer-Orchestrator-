import { logger } from '../logger';
import { cacheHotels, getHotelsInRange } from '../redis/hotelCache';
import { selectBestOffers } from '../services/dedupe';
import { fetchFromSupplier } from '../suppliers/client';
import { BestOffer, SupplierId, SupplierOffer } from '../types';

export async function fetchSupplierHotels(supplier: SupplierId, city: string): Promise<SupplierOffer[]> {
  try {
    return await fetchFromSupplier(supplier, city);
  } catch (err) {
    logger.error({ err, supplier, city }, 'fetchSupplierHotels failed');
    throw err;
  }
}

export async function dedupeHotels(offers: SupplierOffer[]): Promise<BestOffer[]> {
  const best = selectBestOffers(offers);
  logger.info({ input: offers.length, output: best.length }, 'deduped hotels');
  return best;
}

export async function saveHotels(city: string, offers: BestOffer[]): Promise<void> {
  await cacheHotels(city, offers);
  logger.info({ city, count: offers.length }, 'cached hotels in redis');
}

export async function filterHotels(
  city: string,
  minPrice?: number,
  maxPrice?: number,
): Promise<BestOffer[]> {
  const result = await getHotelsInRange(city, minPrice, maxPrice);
  logger.info({ city, minPrice, maxPrice, count: result.length }, 'filtered hotels from redis');
  return result;
}
