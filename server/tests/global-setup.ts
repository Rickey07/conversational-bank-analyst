/**
 * @file Vitest global setup: seeds a fresh test database using the real seed script.
 */

import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { TEST_DATABASE_PATH } from './test-env.js';

/** Runs scripts/src/seed.ts against the isolated test database file. */
export default function seedTestDatabase() {
  const seedScript = resolve(import.meta.dirname, '../../scripts/src/seed.ts');
  execFileSync(process.execPath, ['--import', 'tsx', seedScript], {
    env: { ...process.env, DATABASE_PATH: TEST_DATABASE_PATH },
    stdio: 'ignore',
  });
}
