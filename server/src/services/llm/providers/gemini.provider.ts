/**
 * @file Google Gemini provider (SDK loaded lazily so it is only needed when selected).
 */

import type { LlmProviderConfig } from '../../../config/llm.config.js';
import { LLM_MAX_OUTPUT_TOKENS } from '../../../data/llm.constants.js';
import type { LlmProvider } from '../../../types/llm.types.js';
import { createJsonLlmProvider, requireCredentials } from './json-llm.provider.js';

/** Creates a Gemini-backed provider that requests JSON output. */
export const createGeminiProvider = (config: LlmProviderConfig): LlmProvider => {
  const { apiKey, model } = requireCredentials(config);
  return createJsonLlmProvider(config, async ({ system, user }) => {
    const { GoogleGenAI } = await import('@google/genai');
    const client = new GoogleGenAI({ apiKey });
    const response = await client.models.generateContent({
      model,
      contents: user,
      config: {
        systemInstruction: system,
        responseMimeType: 'application/json',
        maxOutputTokens: LLM_MAX_OUTPUT_TOKENS,
        temperature: 0,
      },
    });
    return response.text ?? '';
  });
};
