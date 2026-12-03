const port = Number(process.env.PORT ?? 3000);

export const config = {
  port,
  logLevel: process.env.LOG_LEVEL ?? 'info',
  temporalAddress: process.env.TEMPORAL_ADDRESS ?? 'localhost:7233',
  taskQueue: process.env.TEMPORAL_TASK_QUEUE ?? 'hotel-offers',
  redisUrl: process.env.REDIS_URL ?? 'redis://localhost:6379',
  supplierBaseUrl: process.env.SUPPLIER_BASE_URL ?? `http://localhost:${port}`,
  cacheTtlSeconds: Number(process.env.CACHE_TTL_SECONDS ?? 300),
};

export type AppConfig = typeof config;
