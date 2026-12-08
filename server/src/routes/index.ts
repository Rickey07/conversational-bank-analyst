/**
 * @file Versioned API router: mounts every resource router under /api/v1.
 */

import { Router } from 'express';
import { healthRouter } from './health.routes.js';
import { queryRouter } from './query.routes.js';

export const API_PREFIX = '/api/v1';

export const apiRouter = Router().use('/health', healthRouter).use('/query', queryRouter);
