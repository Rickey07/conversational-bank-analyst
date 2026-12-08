/**
 * @file Converts zod errors into the API error-detail format.
 */

import type { ZodError } from 'zod';
import type { ErrorDetail } from '../../types/api.types.js';

/** Maps zod issues to `{ path, message }` pairs. */
export const toErrorDetails = (error: ZodError): ErrorDetail[] =>
  error.issues.map((issue) => ({
    path: issue.path.join('.') || '(root)',
    message: issue.message,
  }));
