/**
 * @file Functional application errors carrying HTTP status and error code, consumed by the error handler.
 */

import { ERROR_CODES, type ErrorCode } from '../data/error-codes.js';
import { HTTP_STATUS } from '../data/http-status.js';
import { MESSAGES } from '../data/messages.js';
import type { ErrorDetail } from '../types/api.types.js';

export type AppError = Error & {
  readonly isAppError: true;
  statusCode: number;
  errorCode: ErrorCode;
  details?: ErrorDetail[];
};

type AppErrorInput = {
  statusCode: number;
  errorCode: ErrorCode;
  message: string;
  details?: ErrorDetail[];
  cause?: unknown;
};

/** Functional replacement for a custom error class: an Error tagged with HTTP metadata. */
export const createAppError = ({ statusCode, errorCode, message, details, cause }: AppErrorInput): AppError =>
  Object.assign(new Error(message, { cause }), {
    isAppError: true as const,
    statusCode,
    errorCode,
    details,
  });

/** Type guard for errors created with createAppError. */
export const isAppError = (error: unknown): error is AppError =>
  error instanceof Error && (error as Partial<AppError>).isAppError === true;

/** Error for a query spec that fails catalog validation (422). */
export const invalidQuerySpecError = (reason: string, details?: ErrorDetail[]) =>
  createAppError({
    statusCode: HTTP_STATUS.UNPROCESSABLE_ENTITY,
    errorCode: ERROR_CODES.INVALID_QUERY_SPEC,
    message: MESSAGES.invalidQuerySpec,
    details: details ?? [{ path: 'spec', message: reason }],
  });

/** Error for a question the system cannot map to the data (422). */
export const unsupportedQuestionError = (reason: string = MESSAGES.unsupportedQuestion) =>
  createAppError({
    statusCode: HTTP_STATUS.UNPROCESSABLE_ENTITY,
    errorCode: ERROR_CODES.UNSUPPORTED_QUESTION,
    message: reason,
  });
