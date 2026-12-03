import { config } from './config';
import { logger } from './logger';
import { createServer } from './server';
import { runWorker } from './temporal/worker';

async function main() {
  const app = createServer();
  app.listen(config.port, () => {
    logger.info({ port: config.port }, 'http server listening');
  });

  await runWorker();
}

main().catch((err) => {
  logger.error({ err }, 'fatal startup error');
  process.exit(1);
});
