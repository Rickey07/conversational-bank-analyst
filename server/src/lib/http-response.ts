/**
 * @file Helpers that produce the shared `{ success, data, code }` response envelope.
 */

import type { Response } from 'express';
import { HTTP_STATUS } from '../data/http-status.js';
import type { ApiResponse, ErrorPayload } from '../types/api.types.js';

/** Builds the response envelope object. */
export const buildResponse = <T>(success: boolean, data: T, code: number): ApiResponse<T> => ({
  success,
  data,
  code,
});

/** Sends a successful response with the envelope. */
export const sendSuccess = <T>(res: Response, data: T, code: number = HTTP_STATUS.OK) =>
  res.status(code).json(buildResponse(true, data, code));

/** Sends an error response with the envelope. */
export const sendError = (res: Response, code: number, payload: ErrorPayload) =>
  res.status(code).json(buildResponse(false, payload, code));
