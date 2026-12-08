/**
 * @file Centralised error handler: every error becomes the shared response envelope.
 * Known AppErrors keep their status/message; anything unexpected is logged and masked as a 500.
 */

import type { ErrorRequestHandler } from 'express';
import { env } from '../config/env.js';
import { ERROR_CODES } from '../data/error-codes.js';
import { HTTP_STATUS } from '../data/http-status.js';
import { MESSAGES } from '../data/messages.js';
import { isAppError } from '../lib/app-error.js';
import { sendError } from '../lib/http-response.js';
import { logger } from '../lib/logger.js';
import type { ErrorPayload } from '../types/api.types.js';

type BodyParserError = Error & { type?: string };

/** Maps body-parser failures (bad JSON, too large) to client errors. */
const fromBodyParser = (error: BodyParserError): { status: number; payload: Omit<ErrorPayload, 'requestId'> } | undefined => {
  if (error.type === 'entity.parse.failed') {
    return { status: HTTP_STATUS.BAD_REQUEST, payload: { message: MESSAGES.invalidJson, errorCode: ERROR_CODES.INVALID_JSON } };
  }
  if (error.type === 'entity.too.large') {
    return {
      status: HTTP_STATUS.PAYLOAD_TOO_LARGE,
      payload: { message: MESSAGES.payloadTooLarge, errorCode: ERROR_CODES.PAYLOAD_TOO_LARGE },
    };
  }
  return undefined;
};

/** Express error middleware (must keep 4 parameters). */
export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  const requestId = res.locals.requestId as string | undefined;

  if (isAppError(error)) {
    if (error.statusCode >= HTTP_STATUS.INTERNAL_SERVER_ERROR) {
      logger.error(error.message, { requestId, errorCode: error.errorCode, cause: String(error.cause ?? '') });
    }
    // Spec-level details help debugging but reveal internals, so they are hidden in production.
    const details = env.isProduction ? undefined : error.details;
    sendError(res, error.statusCode, { message: error.message, errorCode: error.errorCode, requestId, details });
    return;
  }

  const parserError = error instanceof Error ? fromBodyParser(error as BodyParserError) : undefined;
  if (parserError) {
    sendError(res, parserError.status, { ...parserError.payload, requestId });
    return;
  }

  logger.error('Unhandled error', { requestId, error: error instanceof Error ? error.stack : String(error) });
  sendError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, {
    message: MESSAGES.internalError,
    errorCode: ERROR_CODES.INTERNAL_ERROR,
    requestId,
  });
};
