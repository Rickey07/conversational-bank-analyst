/**
 * @file Provider registry: the single switch point between LLM vendors.
 * Adding a vendor = one factory here + one entry in data/llm.constants.ts and config/llm.config.ts.
 */

import { getLlmConfig, type LlmProviderConfig } from '../../config/llm.config.js';
import type { LlmProviderName } from '../../data/llm.constants.js';
import type { LlmProvider } from '../../types/llm.types.js';
import { createClaudeProvider } from './providers/claude.provider.js';
import { createGeminiProvider } from './providers/gemini.provider.js';
import { createMockProvider } from './providers/mock.provider.js';
import { createOpenAiProvider } from './providers/openai.provider.js';

const PROVIDER_FACTORIES: Record<LlmProviderName, (config: LlmProviderConfig) => LlmProvider> = {
  MOCK: createMockProvider,
  GEMINI: createGeminiProvider,
  CLAUDE: createClaudeProvider,
  OPENAI: createOpenAiProvider,
};

let activeProvider: LlmProvider | undefined;

/** Returns the provider selected by CURRENT_MODEL (created once, then reused). */
export const getLlmProvider = (): LlmProvider => {
  if (!activeProvider) {
    const config = getLlmConfig();
    activeProvider = PROVIDER_FACTORIES[config.name](config);
  }
  return activeProvider;
};
