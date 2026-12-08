/**
 * @file Parses unknown JSON into the typed API envelope, so the UI never trusts response shape blindly.
 */

import { CLIENT_ERROR_CODES } from '../data/app.constants';
import { UI_TEXT } from '../data/ui-text';
import type { ApiFailure, ApiResponse } from '../types/api.types';

/** True for plain objects. */
const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Checks the `{ success, data, code }` envelope shape. */
export const isApiEnvelope = (value: unknown): value is ApiResponse<unknown> =>
  isObject(value) && typeof value.success === 'boolean' && typeof value.code === 'number' && 'data' in value;

/** True when an error envelope carries a usable message. */
const hasErrorMessage = (value: ApiResponse<unknown>): boolean =>
  value.success || (isObject(value.data) && typeof value.data.message === 'string');

/** Builds a failure envelope for problems detected on the client. */
export const createClientFailure = (message: string, errorCode: string, code = 0): ApiFailure => ({
  success: false,
  code,
  data: { message, errorCode },
});

/** Converts any parsed JSON into a typed ApiResponse (or a client failure if malformed). */
export const parseApiResponse = <T>(json: unknown, httpStatus: number): ApiResponse<T> =>
  isApiEnvelope(json) && hasErrorMessage(json)
    ? (json as ApiResponse<T>)
    : createClientFailure(UI_TEXT.errors.invalidResponse, CLIENT_ERROR_CODES.invalidResponse, httpStatus);
