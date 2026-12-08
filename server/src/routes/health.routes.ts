/**
 * @file Routes for /api/v1/health.
 */

import { Router } from 'express';
import { getHealth } from '../controllers/health.controller.js';

export const healthRouter = Router().get('/', getHealth);
