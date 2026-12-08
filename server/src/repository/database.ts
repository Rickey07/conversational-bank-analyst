/**
 * @file Read-only SQLite connection. The API process can never write: the file is opened with
 * `readonly: true` and `PRAGMA query_only = ON` as a second guard. Seeding uses a separate script.
 */

import { existsSync } from 'node:fs';
import Database from 'better-sqlite3';
import { env } from '../config/env.js';
import { ERROR_CODES } from '../data/error-codes.js';
import { HTTP_STATUS } from '../data/http-status.js';
import { MESSAGES } from '../data/messages.js';
import { createAppError } from '../lib/app-error.js';

let connection: Database.Database | undefined;

/** Error raised when the database file is missing or cannot be opened. */
const databaseUnavailable = (cause?: unknown) =>
  createAppError({
    statusCode: HTTP_STATUS.SERVICE_UNAVAILABLE,
    errorCode: ERROR_CODES.DATABASE_UNAVAILABLE,
    message: MESSAGES.databaseUnavailable,
    cause,
  });

/** Lazily opens (once) and returns the shared read-only connection. */
export const getDatabase = (): Database.Database => {
  if (connection) return connection;
  if (!existsSync(env.DATABASE_PATH)) throw databaseUnavailable();
  try {
    connection = new Database(env.DATABASE_PATH, { readonly: true, fileMustExist: true });
    connection.pragma('query_only = ON');
    return connection;
  } catch (error) {
    throw databaseUnavailable(error);
  }
};

/** Closes the connection (graceful shutdown / tests). */
export const closeDatabase = (): void => {
  connection?.close();
  connection = undefined;
};
