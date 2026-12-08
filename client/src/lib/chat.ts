/**
 * @file Chat helpers composed from the array/string helpers: message factories, derived-state selectors,
 * question validation and predefined-question lookups.
 */

import { PREDEFINED_QUESTIONS } from '../data/predefined-questions';
import { QUESTION_LIMITS } from '../data/app.constants';
import type { AskInput, ChatMessage, UserMessage } from '../types/chat.types';
import type { PredefinedQuestion, QuestionCategoryId } from '../types/ui.types';
import { filterByKey, findByKey, someInArray } from './array';
import { isLengthWithin, normalizeWhitespace } from './string';

/** Unique id for chat messages. */
export const createId = (): string => crypto.randomUUID();

/** Builds the user's chat bubble. */
export const createUserMessage = (text: string): UserMessage => ({ id: createId(), role: 'user', text });

/** Derived state: true while any answer is still pending. */
export const selectIsAsking = (messages: readonly ChatMessage[]): boolean =>
  someInArray(messages, (message) => message.role === 'assistant' && message.status === 'pending');

/** Derived state: true when the conversation has started. */
export const selectHasMessages = (messages: readonly ChatMessage[]): boolean => messages.length > 0;

/** Normalises typed input into an AskInput, or returns undefined if it is not a valid question. */
export const toAskInput = (rawQuestion: string): AskInput | undefined => {
  const question = normalizeWhitespace(rawQuestion);
  return isLengthWithin(question, QUESTION_LIMITS.minLength, QUESTION_LIMITS.maxLength) ? { question } : undefined;
};

/** Builds the AskInput for a predefined question. */
export const predefinedToAskInput = ({ question, key }: PredefinedQuestion): AskInput => ({ question, questionKey: key });

/** Predefined questions belonging to a category. */
export const questionsInCategory = (category: QuestionCategoryId): PredefinedQuestion[] =>
  filterByKey(PREDEFINED_QUESTIONS, 'category', category);

/** Finds a predefined question by its key. */
export const findPredefinedQuestion = (key: string): PredefinedQuestion | undefined =>
  findByKey(PREDEFINED_QUESTIONS, 'key', key);
