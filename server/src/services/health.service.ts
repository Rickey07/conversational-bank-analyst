/**
 * @file Builds the health report (process, database and active LLM provider).
 */

import { env } from '../config/env.js';
import { LLM_PROVIDER_LABELS } from '../data/llm.constants.js';
import { isDatabaseReachable } from '../repository/health.repository.js';

export type HealthReport = {
  status: 'ok' | 'degraded';
  uptimeSeconds: number;
  timestamp: string;
  database: 'up' | 'down';
  llmProvider: { name: string; label: string };
};

/** Collects the current health of the service and its dependencies. */
export const getHealthReport = (): HealthReport => {
  const databaseUp = isDatabaseReachable();
  return {
    status: databaseUp ? 'ok' : 'degraded',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    database: databaseUp ? 'up' : 'down',
    llmProvider: { name: env.CURRENT_MODEL, label: LLM_PROVIDER_LABELS[env.CURRENT_MODEL] },
  };
};
