/**
 * @file Decides HOW to answer a question: predefined (encrypted key → mocked data) or via the active LLM provider.
 */

import { env } from '../config/env.js';
import { ERROR_CODES } from '../data/error-codes.js';
import { HTTP_STATUS } from '../data/http-status.js';
import { MESSAGES } from '../data/messages.js';
import { PREDEFINED_QUERIES } from '../data/predefined-queries.js';
import { createAppError, isAppError } from '../lib/app-error.js';
import { decryptText } from '../lib/crypto.js';
import { logger } from '../lib/logger.js';
import { hasOwnKey } from '../lib/object.js';
import { TIMEOUT_ERROR_NAME } from '../lib/timeout.js';
import type { QueryPlan } from '../types/query.types.js';
import { getLlmProvider } from './llm/provider.registry.js';

export type PlannedQuestion = { plan: QueryPlan; source: 'predefined' | 'llm' };

/** Error for a missing, tampered or unknown predefined question key. */
const invalidQuestionKey = (cause?: unknown) =>
  createAppError({
    statusCode: HTTP_STATUS.BAD_REQUEST,
    errorCode: ERROR_CODES.INVALID_QUESTION_KEY,
    message: MESSAGES.invalidQuestionKey,
    cause,
  });

/** Decrypts the client's question key and returns its mocked plan. */
const planFromPredefinedKey = (encryptedKey: string): QueryPlan => {
  let questionKey: string;
  try {
    questionKey = decryptText(encryptedKey, env.QUESTION_KEY_SECRET);
  } catch (error) {
    throw invalidQuestionKey(error);
  }
  if (!hasOwnKey(PREDEFINED_QUERIES, questionKey)) throw invalidQuestionKey();
  return PREDEFINED_QUERIES[questionKey];
};

/** Asks the configured LLM for a plan, translating vendor failures into API errors. */
const planFromLlm = async (question: string): Promise<QueryPlan> => {
  const provider = getLlmProvider();
  try {
    return await provider.planQuery(question);
  } catch (error) {
    if (isAppError(error)) throw error;
    const isTimeout = error instanceof Error && error.name === TIMEOUT_ERROR_NAME;
    logger.error('LLM provider failed', { provider: provider.name, error: String(error) });
    throw createAppError({
      statusCode: isTimeout ? HTTP_STATUS.GATEWAY_TIMEOUT : HTTP_STATUS.BAD_GATEWAY,
      errorCode: isTimeout ? ERROR_CODES.LLM_TIMEOUT : ERROR_CODES.LLM_PROVIDER_ERROR,
      message: isTimeout ? MESSAGES.llmTimeout : MESSAGES.llmProviderError,
      cause: error,
    });
  }
};

/** Produces a query plan for the question. */
export const planQuestion = async (question: string, encryptedQuestionKey?: string): Promise<PlannedQuestion> =>
  encryptedQuestionKey
    ? { plan: planFromPredefinedKey(encryptedQuestionKey), source: 'predefined' }
    : { plan: await planFromLlm(question), source: 'llm' };
