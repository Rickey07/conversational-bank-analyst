/**
 * @file Routes for /api/v1/query.
 */

import { Router } from 'express';
import { postQuery } from '../controllers/query.controller.js';
import { validateBody } from '../middlewares/validate-request.js';
import { queryRequestSchema } from '../lib/validation/query-request.schema.js';

export const queryRouter = Router().post('/', validateBody(queryRequestSchema), postQuery);
