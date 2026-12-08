/**
 * @file LLM configuration pipeline: maps CURRENT_MODEL and provider env vars to one provider config object.
 */

import { env } from './env.js';
import type { LlmProviderName } from '../data/llm.constants.js';

export type LlmProviderConfig = {
  name: LlmProviderName;
  apiKey?: string;
  model?: string;
  timeoutMs: number;
};

/**
 * Single place that maps env vars → provider settings.
 * Switching provider = change CURRENT_MODEL (and set that provider's API key) in .env.
 */
const PROVIDER_SETTINGS: Record<LlmProviderName, Omit<LlmProviderConfig, 'name' | 'timeoutMs'>> = {
  MOCK: {},
  GEMINI: { apiKey: env.GEMINI_API_KEY, model: env.GEMINI_MODEL },
  CLAUDE: { apiKey: env.CLAUDE_API_KEY, model: env.CLAUDE_MODEL },
  OPENAI: { apiKey: env.OPENAI_API_KEY, model: env.OPENAI_MODEL },
};

/** Returns the settings (key, model, timeout) for the given or currently selected provider. */
export const getLlmConfig = (name: LlmProviderName = env.CURRENT_MODEL): LlmProviderConfig => ({
  name,
  timeoutMs: env.LLM_TIMEOUT_MS,
  ...PROVIDER_SETTINGS[name],
});
