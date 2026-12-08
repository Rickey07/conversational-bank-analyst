/**
 * @file Per-IP rate limiting for the API, replying in the shared response format.
 */

import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';
import { ERROR_CODES } from '../data/error-codes.js';
import { HTTP_STATUS } from '../data/http-status.js';
import { MESSAGES } from '../data/messages.js';
import { sendError } from '../lib/http-response.js';

/** Limits each IP to RATE_LIMIT_MAX requests per RATE_LIMIT_WINDOW_MS. */
export const apiRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  limit: env.RATE_LIMIT_MAX,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (_req, res) =>
    sendError(res, HTTP_STATUS.TOO_MANY_REQUESTS, {
      message: MESSAGES.rateLimited,
      errorCode: ERROR_CODES.RATE_LIMITED,
      requestId: res.locals.requestId,
    }),
});
