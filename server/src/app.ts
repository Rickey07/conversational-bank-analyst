/**
 * @file Express application factory (no listening here, so tests can mount it with supertest).
 */

import express from 'express';
import { errorHandler } from './middlewares/error-handler.js';
import { notFound } from './middlewares/not-found.js';
import { apiRateLimiter } from './middlewares/rate-limiter.js';
import { requestId } from './middlewares/request-id.js';
import { requestLogger } from './middlewares/request-logger.js';
import { corsPolicy, securityHeaders } from './middlewares/security.js';
import { API_PREFIX, apiRouter } from './routes/index.js';

const JSON_BODY_LIMIT = '10kb';

/** Builds the app with its middleware chain in a fixed, deliberate order. */
export const createApp = () =>
  express()
    .disable('x-powered-by')
    .use(requestId)
    .use(requestLogger)
    .use(securityHeaders)
    .use(corsPolicy)
    .use(express.json({ limit: JSON_BODY_LIMIT }))
    .use(API_PREFIX, apiRateLimiter, apiRouter)
    .use(notFound)
    .use(errorHandler);
