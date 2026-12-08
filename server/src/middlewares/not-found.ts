/**
 * @file Fallback for unknown routes.
 */

import type { RequestHandler } from 'express';
import { ERROR_CODES } from '../data/error-codes.js';
import { HTTP_STATUS } from '../data/http-status.js';
import { MESSAGES } from '../data/messages.js';
import { sendError } from '../lib/http-response.js';

/** Replies 404 in the shared response format. */
export const notFound: RequestHandler = (_req, res) => {
  sendError(res, HTTP_STATUS.NOT_FOUND, {
    message: MESSAGES.notFound,
    errorCode: ERROR_CODES.NOT_FOUND,
    requestId: res.locals.requestId,
  });
};
