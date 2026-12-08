/**
 * @file Logs one structured line per request once the response has finished.
 */

import type { RequestHandler } from 'express';
import { logger } from '../lib/logger.js';

/** Logs method, path, status and duration (never the body, which may contain user input). */
export const requestLogger: RequestHandler = (req, res, next) => {
  const startedAt = process.hrtime.bigint();
  res.on('finish', () => {
    logger.info('request', {
      requestId: res.locals.requestId,
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durationMs: Number(process.hrtime.bigint() - startedAt) / 1e6,
    });
  });
  next();
};
