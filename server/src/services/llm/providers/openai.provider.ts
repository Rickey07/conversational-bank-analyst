/**
 * @file OpenAI provider (SDK loaded lazily so it is only needed when selected).
 */

import type { LlmProviderConfig } from '../../../config/llm.config.js';
import { LLM_MAX_OUTPUT_TOKENS } from '../../../data/llm.constants.js';
import type { LlmProvider } from '../../../types/llm.types.js';
import { createJsonLlmProvider, requireCredentials } from './json-llm.provider.js';

/** Creates an OpenAI-backed provider using JSON response mode. */
export const createOpenAiProvider = (config: LlmProviderConfig): LlmProvider => {
  const { apiKey, model } = requireCredentials(config);
  return createJsonLlmProvider(config, async ({ system, user }) => {
    const { default: OpenAI } = await import('openai');
    const client = new OpenAI({ apiKey });
    const completion = await client.chat.completions.create({
      model,
      max_completion_tokens: LLM_MAX_OUTPUT_TOKENS,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    });
    return completion.choices[0]?.message.content ?? '';
  });
};
