import { Router } from 'express';
import { pingSupplier } from '../suppliers/client';

export const healthRouter = Router();

healthRouter.get('/health', async (_req, res) => {
  const [a, b] = await Promise.all([pingSupplier('A'), pingSupplier('B')]);
  const healthy = a && b;

  res.status(healthy ? 200 : 503).json({
    status: healthy ? 'ok' : 'degraded',
    suppliers: {
      supplierA: a ? 'up' : 'down',
      supplierB: b ? 'up' : 'down',
    },
  });
});
