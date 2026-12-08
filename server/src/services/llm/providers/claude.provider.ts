/**
 * @file Anthropic Claude provider (SDK loaded lazily so it is only needed when selected).
 */

import type { LlmProviderConfig } from '../../../config/llm.config.js';
import { LLM_MAX_OUTPUT_TOKENS } from '../../../data/llm.constants.js';
import type { LlmProvider } from '../../../types/llm.types.js';
import { createJsonLlmProvider, requireCredentials } from './json-llm.provider.js';

/** Creates a Claude-backed provider; concatenates the text blocks of the reply. */
export const createClaudeProvider = (config: LlmProviderConfig): LlmProvider => {
  const { apiKey, model } = requireCredentials(config);
  return createJsonLlmProvider(config, async ({ system, user }) => {
    const { default: Anthropic } = await import('@anthropic-ai/sdk');
    const client = new Anthropic({ apiKey });
    const message = await client.messages.create({
      model,
      max_tokens: LLM_MAX_OUTPUT_TOKENS,
      system,
      messages: [{ role: 'user', content: user }],
    });
    return message.content.map((block) => (block.type === 'text' ? block.text : '')).join('');
  });
};
