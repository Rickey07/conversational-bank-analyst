/**
 * @file Supported LLM providers and their display labels.
 */

export const LLM_PROVIDERS = ['MOCK', 'GEMINI', 'CLAUDE', 'OPENAI'] as const;

export type LlmProviderName = (typeof LLM_PROVIDERS)[number];

export const LLM_PROVIDER_LABELS: Record<LlmProviderName, string> = {
  MOCK: 'Mocked LLM (rule based)',
  GEMINI: 'Google Gemini',
  CLAUDE: 'Anthropic Claude',
  OPENAI: 'OpenAI',
};

export const LLM_MAX_OUTPUT_TOKENS = 1024;
