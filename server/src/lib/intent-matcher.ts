/**
 * @file Keyword intent matcher behind the mocked LLM provider (pure and easily unit-tested).
 */

import type { MockIntent } from '../data/mock-intents.js';

/** Lower-cases and collapses whitespace/punctuation so keywords match reliably. */
export const normalizeQuestion = (question: string): string =>
  ` ${question.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim()} `;

/** True when at least one keyword of the group appears in the normalized question. */
const matchesGroup = (normalized: string, group: readonly string[]): boolean =>
  group.some((keyword) => normalized.includes(keyword));

/** Returns the most specific intent whose keyword groups all match, or undefined. */
export const matchIntent = (question: string, intents: readonly MockIntent[]): MockIntent | undefined => {
  const normalized = normalizeQuestion(question);
  return intents
    .filter((intent) => intent.match.every((group) => matchesGroup(normalized, group)))
    .reduce<MockIntent | undefined>(
      (best, intent) => (!best || intent.match.length > best.match.length ? intent : best),
      undefined,
    );
};
