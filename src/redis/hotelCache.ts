import { config } from '../config';
import { BestOffer } from '../types';
import { redis } from './client';

function cacheKey(city: string): string {
  return `hotels:${city.trim().toLowerCase()}`;
}

export async function cacheHotels(city: string, offers: BestOffer[]): Promise<void> {
  const key = cacheKey(city);
  const pipeline = redis.multi();
  pipeline.del(key);
  for (const offer of offers) {
    pipeline.zadd(key, offer.price, JSON.stringify(offer));
  }
  pipeline.expire(key, config.cacheTtlSeconds);
  await pipeline.exec();
}

export async function getHotelsInRange(
  city: string,
  minPrice?: number,
  maxPrice?: number,
): Promise<BestOffer[]> {
  const key = cacheKey(city);
  const min = minPrice ?? '-inf';
  const max = maxPrice ?? '+inf';
  const members = await redis.zrangebyscore(key, min, max);
  return members.map((m) => JSON.parse(m) as BestOffer);
}
