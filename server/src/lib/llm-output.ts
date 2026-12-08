/**
 * @file Parses and validates raw text returned by a real LLM into a QueryPlan.
 */

import { invalidQuerySpecError } from './app-error.js';
import { stripNulls } from './object.js';
import { llmOutputSchema } from './validation/llm-output.schema.js';
import { toErrorDetails } from './validation/zod-issues.js';
import type { QueryPlan } from '../types/query.types.js';

/** Removes ```json fences some models wrap around JSON. */
const stripCodeFences = (text: string): string =>
  text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');

/** Parses JSON without throwing a raw SyntaxError to the caller. */
const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(stripCodeFences(text));
  } catch {
    throw invalidQuerySpecError('The AI response was not valid JSON');
  }
};

/** Validates LLM output against the schema and converts it to a QueryPlan. */
export const parseLlmPlan = (rawText: string): QueryPlan => {
  const result = llmOutputSchema.safeParse(stripNulls(parseJson(rawText)));
  if (!result.success) {
    throw invalidQuerySpecError('The AI response did not match the query format', toErrorDetails(result.error));
  }
  if ('unsupported' in result.data) return { kind: 'unsupported', reason: result.data.reason };
  return { kind: 'query', title: result.data.title, spec: result.data.spec };
};
