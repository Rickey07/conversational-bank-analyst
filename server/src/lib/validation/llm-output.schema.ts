/**
 * @file Zod schema for raw JSON returned by real LLM providers.
 */

import { z } from 'zod';
import { querySpecSchema } from './query-spec.schema.js';

/** What a real LLM must return: a titled query spec, or an explicit "unsupported". */
export const llmOutputSchema = z.union([
  z.object({ unsupported: z.literal(true), reason: z.string().max(300) }),
  z.object({ title: z.string().min(1).max(120), spec: querySpecSchema }),
]);

export type LlmOutput = z.output<typeof llmOutputSchema>;
