/**
 * @file Filesystem paths shared by the seed script (repo root, schema file).
 */

import { dirname, isAbsolute, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

export const REPO_ROOT = resolve(here, '../../..');
export const SCHEMA_PATH = resolve(here, '../../sql/schema.sql');

/** Resolves a path relative to the repository root unless it is already absolute. */
export const resolveFromRoot = (path: string): string =>
  isAbsolute(path) ? path : resolve(REPO_ROOT, path);
