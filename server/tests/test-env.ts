/**
 * @file Shared test settings: an isolated SQLite file and deterministic env for the test run.
 */

import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const serverRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export const TEST_DATABASE_PATH = resolve(serverRoot, '.vitest/bank.test.sqlite');
export const TEST_SECRET = 'test-secret-with-enough-length';

export const TEST_ENV = {
  NODE_ENV: 'test',
  CURRENT_MODEL: 'MOCK',
  DATABASE_PATH: TEST_DATABASE_PATH,
  QUESTION_KEY_SECRET: TEST_SECRET,
  RATE_LIMIT_MAX: '1000',
};
