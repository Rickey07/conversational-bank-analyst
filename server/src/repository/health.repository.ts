/**
 * @file Database liveness check used by the health endpoint.
 */

import { getDatabase } from './database.js';

/** Returns true when the database answers a trivial query. */
export const isDatabaseReachable = (): boolean => {
  try {
    return getDatabase().prepare('SELECT 1 AS ok').get() !== undefined;
  } catch {
    return false;
  }
};
