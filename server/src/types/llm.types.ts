/**
 * @file Types that every LLM provider implementation must satisfy.
 */

import type { LlmProviderName } from '../data/llm.constants.js';
import type { QueryPlan } from './query.types.js';

export type LlmProvider = {
  name: LlmProviderName;
  model?: string;
  planQuery: (question: string) => Promise<QueryPlan>;
};

/** A provider-specific call that turns (system, user) prompts into raw text. */
export type CompletionFn = (prompt: { system: string; user: string }) => Promise<string>;
