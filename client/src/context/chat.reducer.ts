/**
 * @file Pure reducer for the chat. The message list is the only stored state;
 * everything else (is asking, has messages) is derived from it.
 */

import type { ChatAction, ChatMessage, ChatState } from '../types/chat.types';
import { mapArray } from '../lib/array';

export const INITIAL_CHAT_STATE: ChatState = { messages: [] };

/** Replaces the assistant message with the given id. */
const updateMessage = (messages: ChatMessage[], id: string, next: (message: ChatMessage) => ChatMessage) =>
  mapArray(messages, (message) => (message.id === id ? next(message) : message));

/** Applies one chat action to the state. */
export const chatReducer = (state: ChatState, action: ChatAction): ChatState => {
  switch (action.type) {
    case 'question/asked':
      return {
        messages: [
          ...state.messages,
          action.userMessage,
          { id: action.assistantId, role: 'assistant', status: 'pending', request: action.request },
        ],
      };
    case 'question/answered':
      return {
        messages: updateMessage(state.messages, action.id, (message) =>
          message.role === 'assistant' ? { ...message, status: 'success', result: action.result } : message,
        ),
      };
    case 'question/failed':
      return {
        messages: updateMessage(state.messages, action.id, (message) =>
          message.role === 'assistant' ? { ...message, status: 'error', error: action.error } : message,
        ),
      };
    case 'chat/cleared':
      return INITIAL_CHAT_STATE;
  }
};
