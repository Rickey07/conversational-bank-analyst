/**
 * @file Repository-level path helpers for the server.
 */

import { dirname, isAbsolute, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** server/src/config → repository root (works for both src/ and dist/ layouts). */
export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');

/** Resolves a path relative to the repository root unless it is already absolute. */
export const resolveFromRoot = (path: string): string =>
  isAbsolute(path) ? path : resolve(REPO_ROOT, path);
