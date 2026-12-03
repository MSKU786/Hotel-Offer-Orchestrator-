import path from 'path';
import { NativeConnection, Worker } from '@temporalio/worker';
import { config } from '../config';
import { logger } from '../logger';
import * as activities from './activities';
import { connectWithRetry } from './retry';

export async function runWorker(): Promise<void> {
  const connection = await connectWithRetry('temporal-worker', () =>
    NativeConnection.connect({ address: config.temporalAddress }),
  );

  const worker = await Worker.create({
    connection,
    taskQueue: config.taskQueue,
    workflowsPath: path.join(__dirname, 'workflows'),
    activities,
  });

  logger.info({ taskQueue: config.taskQueue }, 'temporal worker started');
  await worker.run();
}
