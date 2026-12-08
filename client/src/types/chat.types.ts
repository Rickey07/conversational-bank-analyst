/**
 * @file Chat domain types: messages and reducer actions.
 */

import type { ApiErrorPayload, QueryResult } from './api.types';

/** What the user asked; questionKey is set only for predefined questions. */
export type AskInput = { question: string; questionKey?: string };

export type UserMessage = { id: string; role: 'user'; text: string };

type AssistantBase = { id: string; role: 'assistant'; request: AskInput };

export type AssistantMessage =
  | (AssistantBase & { status: 'pending' })
  | (AssistantBase & { status: 'success'; result: QueryResult })
  | (AssistantBase & { status: 'error'; error: ApiErrorPayload });

export type ChatMessage = UserMessage | AssistantMessage;

export type ChatState = { messages: ChatMessage[] };

export type ChatAction =
  | { type: 'question/asked'; userMessage: UserMessage; assistantId: string; request: AskInput }
  | { type: 'question/answered'; id: string; result: QueryResult }
  | { type: 'question/failed'; id: string; error: ApiErrorPayload }
  | { type: 'chat/cleared' };

export type ChatActions = {
  askQuestion: (input: AskInput) => Promise<void>;
  clearChat: () => void;
};
