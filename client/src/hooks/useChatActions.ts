/**
 * @file Write-side chat hook.
 */

import { use } from 'react';
import { ChatActionsContext } from '../context/chat.context';

/** Returns chat actions; throws if used outside ChatProvider. */
export const useChatActions = () => {
  const actions = use(ChatActionsContext);
  if (!actions) throw new Error('useChatActions must be used inside <ChatProvider>');
  return actions;
};
