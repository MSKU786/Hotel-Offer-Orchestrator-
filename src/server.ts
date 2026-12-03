import express, { NextFunction, Request, Response } from 'express';
import pinoHttp from 'pino-http';
import { logger } from './logger';
import { healthRouter } from './routes/health';
import { hotelsRouter } from './routes/hotels';
import { suppliersRouter } from './routes/suppliers';

export function createServer() {
  const app = express();

  app.use(pinoHttp({ logger }));
  app.use(express.json());

  app.use(healthRouter);
  app.use(suppliersRouter);
  app.use(hotelsRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: 'not found' });
  });

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    logger.error({ err }, 'unhandled request error');
    res.status(500).json({ error: 'internal server error' });
  });

  return app;
}
