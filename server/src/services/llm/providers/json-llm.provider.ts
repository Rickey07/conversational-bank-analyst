/**
 * @file Generic wrapper turning any provider's completion function into an LlmProvider:
 * same prompt, timeout handling and strict output validation for every vendor.
 */

import type { LlmProviderConfig } from '../../../config/llm.config.js';
import { SYSTEM_PROMPT } from '../../../lib/llm-prompt.js';
import { parseLlmPlan } from '../../../lib/llm-output.js';
import { withTimeout } from '../../../lib/timeout.js';
import type { CompletionFn, LlmProvider } from '../../../types/llm.types.js';

/** Builds an LlmProvider from a vendor-specific completion function. */
export const createJsonLlmProvider = (config: LlmProviderConfig, complete: CompletionFn): LlmProvider => ({
  name: config.name,
  model: config.model,
  planQuery: async (question) => {
    const text = await withTimeout(complete({ system: SYSTEM_PROMPT, user: question }), config.timeoutMs);
    return parseLlmPlan(text);
  },
});

/** Ensures a provider has the API key and model it needs. */
export const requireCredentials = (config: LlmProviderConfig) => {
  if (!config.apiKey || !config.model) throw new Error(`${config.name} provider is missing an API key or model`);
  return { apiKey: config.apiKey, model: config.model };
};
