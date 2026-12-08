/**
 * @file Data access for analytics queries. Executes ONLY single, parameterised SELECT statements.
 */

import { performance } from 'node:perf_hooks';
import { ERROR_CODES } from '../data/error-codes.js';
import { HTTP_STATUS } from '../data/http-status.js';
import { MESSAGES } from '../data/messages.js';
import { createAppError, isAppError } from '../lib/app-error.js';
import type { ResultRow, SqlValue } from '../types/query.types.js';
import { getDatabase } from './database.js';

const SINGLE_SELECT = /^\s*SELECT\s[^;]*$/i;

export type QueryExecution = { rows: ResultRow[]; durationMs: number };

/** Error for any statement that is not a single read-only SELECT. */
const readOnlyViolation = () =>
  createAppError({
    statusCode: HTTP_STATUS.BAD_REQUEST,
    errorCode: ERROR_CODES.READ_ONLY_VIOLATION,
    message: MESSAGES.readOnlyViolation,
  });

/** Runs a SELECT with bound parameters; rejects anything that would not just read data. */
export const runReadOnlyQuery = (sql: string, params: readonly SqlValue[]): QueryExecution => {
  if (!SINGLE_SELECT.test(sql)) throw readOnlyViolation();
  try {
    const statement = getDatabase().prepare(sql);
    if (!statement.reader) throw readOnlyViolation();

    const startedAt = performance.now();
    const rows = statement.all(...params) as ResultRow[];
    return { rows, durationMs: Math.round((performance.now() - startedAt) * 100) / 100 };
  } catch (error) {
    if (isAppError(error)) throw error;
    throw createAppError({
      statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      errorCode: ERROR_CODES.DATABASE_ERROR,
      message: MESSAGES.databaseError,
      cause: error,
    });
  }
};
