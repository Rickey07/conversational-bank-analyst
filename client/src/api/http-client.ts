/**
 * @file Minimal typed HTTP client. Always resolves to an ApiResponse (never throws),
 * converting network failures and timeouts into the same error envelope the server uses.
 */

import { API_BASE_URL, CLIENT_ERROR_CODES, REQUEST_TIMEOUT_MS } from '../data/app.constants';
import { UI_TEXT } from '../data/ui-text';
import { createClientFailure, parseApiResponse } from '../lib/response';
import type { ApiResponse } from '../types/api.types';

/** Maps a thrown fetch error to a client failure envelope. */
const toTransportFailure = (error: unknown) =>
  error instanceof DOMException && error.name === 'TimeoutError'
    ? createClientFailure(UI_TEXT.errors.timeout, CLIENT_ERROR_CODES.timeout)
    : createClientFailure(UI_TEXT.errors.network, CLIENT_ERROR_CODES.network);

/** Sends a request and parses the JSON envelope. */
const request = async <T>(path: string, init: RequestInit): Promise<ApiResponse<T>> => {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init.headers },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    const json: unknown = await response.json().catch(() => null);
    return parseApiResponse<T>(json, response.status);
  } catch (error) {
    return toTransportFailure(error);
  }
};

/** POSTs a JSON body. */
export const postJson = <T>(path: string, body: unknown) =>
  request<T>(path, { method: 'POST', body: JSON.stringify(body) });

/** GETs a resource. */
export const getJson = <T>(path: string) => request<T>(path, { method: 'GET' });
