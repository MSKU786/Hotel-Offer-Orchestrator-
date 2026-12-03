import { Router } from 'express';
import { config } from '../config';
import { getTemporalClient } from '../temporal/client';
import { aggregateHotelsWorkflow } from '../temporal/workflows';
import { HotelQuery } from '../types';

export const hotelsRouter = Router();

function parsePrice(value: unknown, field: string): number | undefined {
  if (value === undefined || value === '') return undefined;
  const num = Number(value);
  if (Number.isNaN(num) || num < 0) {
    throw new Error(`${field} must be a non-negative number`);
  }
  return num;
}

hotelsRouter.get('/api/hotels', async (req, res, next) => {
  try {
    const city = String(req.query.city ?? '').trim();
    if (!city) {
      return res.status(400).json({ error: 'city query parameter is required' });
    }

    const minPrice = parsePrice(req.query.minPrice, 'minPrice');
    const maxPrice = parsePrice(req.query.maxPrice, 'maxPrice');
    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
      return res.status(400).json({ error: 'minPrice cannot be greater than maxPrice' });
    }

    const query: HotelQuery = { city, minPrice, maxPrice };
    const client = await getTemporalClient();
    const handle = await client.workflow.start(aggregateHotelsWorkflow, {
      taskQueue: config.taskQueue,
      workflowId: `hotels-${city.toLowerCase()}-${Date.now()}`,
      args: [query],
    });

    const result = await handle.result();
    return res.json(result);
  } catch (err) {
    if (err instanceof Error && err.message.includes('must be a non-negative number')) {
      return res.status(400).json({ error: err.message });
    }
    return next(err);
  }
});
