/**
 * @file Query endpoint controller: thin HTTP adapter over the query service.
 */

import type { RequestHandler } from 'express';
import { sendSuccess } from '../lib/http-response.js';
import type { QueryRequest } from '../lib/validation/query-request.schema.js';
import { answerQuestion } from '../services/query.service.js';

/** POST /api/v1/query → answers a question (body already validated by validateBody). */
export const postQuery: RequestHandler = async (req, res) => {
  const result = await answerQuestion(req.body as QueryRequest);
  sendSuccess(res, result);
};
