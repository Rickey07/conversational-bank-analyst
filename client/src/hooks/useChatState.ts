/**
 * @file Read-side chat hook: messages plus derived flags (no extra state).
 */

import { use } from 'react';
import { ChatStateContext } from '../context/chat.context';
import { selectHasMessages, selectIsAsking } from '../lib/chat';

/** Returns messages and values derived from them. */
export const useChatState = () => {
  const { messages } = use(ChatStateContext);
  return { messages, isAsking: selectIsAsking(messages), hasMessages: selectHasMessages(messages) };
};
