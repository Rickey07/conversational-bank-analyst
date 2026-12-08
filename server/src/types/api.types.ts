/**
 * @file Shared API contract types: response envelope and error payload.
 */

import type { ErrorCode } from '../data/error-codes.js';

/** The one response envelope every endpoint returns. */
export type ApiResponse<T> = {
  success: boolean;
  data: T;
  code: number;
};

export type ErrorDetail = { path: string; message: string };

export type ErrorPayload = {
  message: string;
  errorCode: ErrorCode;
  requestId?: string;
  details?: ErrorDetail[];
};
