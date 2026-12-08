/**
 * @file Application-wide constants (API, limits, timing).
 */

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';
export const QUESTION_KEY_SECRET = import.meta.env.VITE_QUESTION_KEY_SECRET ?? '';

export const API_ROUTES = {
  query: '/query',
  health: '/health',
} as const;

export const REQUEST_TIMEOUT_MS = 30_000;
export const COPY_FEEDBACK_MS = 1_800;

export const QUESTION_LIMITS = { minLength: 3, maxLength: 500 } as const;

export const CLIENT_ERROR_CODES = {
  network: 'CLIENT_NETWORK_ERROR',
  timeout: 'CLIENT_TIMEOUT',
  invalidResponse: 'CLIENT_INVALID_RESPONSE',
  encryption: 'CLIENT_ENCRYPTION_ERROR',
} as const;
