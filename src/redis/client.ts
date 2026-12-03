import Redis from 'ioredis';
import { config } from '../config';
import { logger } from '../logger';

export const redis = new Redis(config.redisUrl, {
  maxRetriesPerRequest: 3,
  lazyConnect: false,
});

redis.on('error', (err) => logger.error({ err }, 'redis error'));
redis.on('connect', () => logger.info('connected to redis'));
