import { Client, Connection } from '@temporalio/client';
import { config } from '../config';
import { connectWithRetry } from './retry';

let clientPromise: Promise<Client> | null = null;

export function getTemporalClient(): Promise<Client> {
  if (!clientPromise) {
    clientPromise = connectWithRetry('temporal-client', async () => {
      const connection = await Connection.connect({ address: config.temporalAddress });
      return new Client({ connection });
    });
  }
  return clientPromise;
}
