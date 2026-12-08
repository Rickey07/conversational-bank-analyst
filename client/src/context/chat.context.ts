/**
 * @file Chat contexts. State and actions are split so components that only dispatch
 * (e.g. suggestion buttons) do not re-render when messages change.
 */

import { createContext } from 'react';
import type { ChatActions, ChatState } from '../types/chat.types';
import { INITIAL_CHAT_STATE } from './chat.reducer';

export const ChatStateContext = createContext<ChatState>(INITIAL_CHAT_STATE);
export const ChatActionsContext = createContext<ChatActions | null>(null);
