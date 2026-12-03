import { proxyActivities } from '@temporalio/workflow';
import type * as activities from './activities';
import type { BestOffer, HotelQuery } from '../types';

const { fetchSupplierHotels, dedupeHotels, saveHotels, filterHotels } = proxyActivities<typeof activities>({
  startToCloseTimeout: '10 seconds',
  retry: { maximumAttempts: 2 },
});

export async function aggregateHotelsWorkflow(query: HotelQuery): Promise<BestOffer[]> {
  const { city, minPrice, maxPrice } = query;

  // Call both suppliers in parallel; a failing supplier yields an empty list
  // so the other supplier's results are still returned.
  const [fromA, fromB] = await Promise.all([
    fetchSupplierHotels('A', city).catch(() => []),
    fetchSupplierHotels('B', city).catch(() => []),
  ]);

  const deduped = await dedupeHotels([...fromA, ...fromB]);
  await saveHotels(city, deduped);

  return filterHotels(city, minPrice, maxPrice);
}
