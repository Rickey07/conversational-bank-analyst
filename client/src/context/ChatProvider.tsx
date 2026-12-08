/**
 * @file Application-level chat state provider (useReducer + split contexts).
 * The React Compiler memoises `actions`, so no manual useCallback/useMemo is needed.
 */

import { useReducer, type ReactNode } from 'react';
import { submitQuestion } from '../api/query.api';
import { createId, createUserMessage } from '../lib/chat';
import type { AskInput, ChatActions } from '../types/chat.types';
import { ChatActionsContext, ChatStateContext } from './chat.context';
import { INITIAL_CHAT_STATE, chatReducer } from './chat.reducer';

/** Provides chat state and actions to the whole app. */
export const ChatProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(chatReducer, INITIAL_CHAT_STATE);

  /** Adds the question to the thread, calls the API and records the outcome. */
  const askQuestion = async (request: AskInput) => {
    const assistantId = createId();
    dispatch({ type: 'question/asked', userMessage: createUserMessage(request.question), assistantId, request });
    const response = await submitQuestion(request);
    dispatch(
      response.success
        ? { type: 'question/answered', id: assistantId, result: response.data }
        : { type: 'question/failed', id: assistantId, error: response.data },
    );
  };

  const actions: ChatActions = { askQuestion, clearChat: () => dispatch({ type: 'chat/cleared' }) };

  return (
    <ChatStateContext value={state}>
      <ChatActionsContext value={actions}>{children}</ChatActionsContext>
    </ChatStateContext>
  );
};
