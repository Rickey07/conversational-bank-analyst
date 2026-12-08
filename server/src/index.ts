/**
 * @file Server entry point: starts HTTP listening and handles graceful shutdown.
 */

import { createApp } from './app.js';
import { env } from './config/env.js';
import { LLM_PROVIDER_LABELS } from './data/llm.constants.js';
import { logger } from './lib/logger.js';
import { closeDatabase } from './repository/database.js';

const server = createApp().listen(env.PORT, () => {
  logger.info('server started', {
    url: `http://localhost:${env.PORT}`,
    llmProvider: LLM_PROVIDER_LABELS[env.CURRENT_MODEL],
    database: env.DATABASE_PATH,
  });
});

/** Stops accepting connections, then releases the database handle. */
const shutdown = (signal: string) => {
  logger.info('shutting down', { signal });
  server.close(() => {
    closeDatabase();
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
