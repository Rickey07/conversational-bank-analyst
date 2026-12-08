/**
 * @file Mocked LLM provider: maps free-text questions to predefined plans with keyword rules.
 * Returns the same QueryPlan contract as real providers, so it is a drop-in replacement.
 */

import { MOCK_INTENTS } from '../../../data/mock-intents.js';
import { PREDEFINED_QUERIES } from '../../../data/predefined-queries.js';
import { MESSAGES } from '../../../data/messages.js';
import { matchIntent } from '../../../lib/intent-matcher.js';
import type { LlmProvider } from '../../../types/llm.types.js';

/** Creates the mock provider (no API key or network needed). */
export const createMockProvider = (): LlmProvider => ({
  name: 'MOCK',
  model: 'keyword-rules',
  planQuery: async (question) => {
    const intent = matchIntent(question, MOCK_INTENTS);
    return intent ? PREDEFINED_QUERIES[intent.key] : { kind: 'unsupported', reason: MESSAGES.unsupportedQuestion };
  },
});
