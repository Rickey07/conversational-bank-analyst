/**
 * @file Generic zod request-body validation middleware.
 */

import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { ERROR_CODES } from '../data/error-codes.js';
import { HTTP_STATUS } from '../data/http-status.js';
import { MESSAGES } from '../data/messages.js';
import { createAppError } from '../lib/app-error.js';
import { toErrorDetails } from '../lib/validation/zod-issues.js';

/** Validates req.body with the schema and replaces it with the parsed (sanitised) value. */
export const validateBody =
  (schema: ZodType): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      throw createAppError({
        statusCode: HTTP_STATUS.BAD_REQUEST,
        errorCode: ERROR_CODES.VALIDATION_ERROR,
        message: MESSAGES.validationFailed,
        details: toErrorDetails(result.error),
      });
    }
    req.body = result.data;
    next();
  };
