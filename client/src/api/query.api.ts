/**
 * @file Query API: builds the request (encrypting predefined keys) and calls POST /api/v1/query.
 */

import { API_ROUTES, CLIENT_ERROR_CODES, QUESTION_KEY_SECRET } from '../data/app.constants';
import { UI_TEXT } from '../data/ui-text';
import { encryptText } from '../lib/crypto';
import { createClientFailure } from '../lib/response';
import type { ApiResponse, QueryRequest, QueryResult } from '../types/api.types';
import type { AskInput } from '../types/chat.types';
import { postJson } from './http-client';

/** Builds the request body; predefined keys are encrypted, free text is sent as-is. */
const buildQueryRequest = async ({ question, questionKey }: AskInput): Promise<QueryRequest> =>
  questionKey
    ? { question, encryptedQuestionKey: await encryptText(questionKey, QUESTION_KEY_SECRET) }
    : { question };

/** Asks the backend a question and returns the typed envelope. */
export const submitQuestion = async (input: AskInput): Promise<ApiResponse<QueryResult>> => {
  try {
    return await postJson<QueryResult>(API_ROUTES.query, await buildQueryRequest(input));
  } catch {
    return createClientFailure(UI_TEXT.errors.encryption, CLIENT_ERROR_CODES.encryption);
  }
};
