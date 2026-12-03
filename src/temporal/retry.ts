import { logger } from '../logger';

export async function connectWithRetry<T>(
  label: string,
  connect: () => Promise<T>,
  attempts = 10,
  delayMs = 3000,
): Promise<T> {
  let lastErr: unknown;
  for (let i = 1; i <= attempts; i += 1) {
    try {
      return await connect();
    } catch (err) {
      lastErr = err;
      logger.warn({ label, attempt: i, attempts }, 'connection failed, retrying');
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastErr;
}
