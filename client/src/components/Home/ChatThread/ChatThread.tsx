/**
 * @file Scrollable conversation: empty state, or the list of user/assistant messages.
 */

import { useChatState } from '../../../hooks/useChatState';
import { useScrollIntoView } from '../../../hooks/useScrollIntoView';
import { mapArray } from '../../../lib/array';
import { AssistantMessage } from './AssistantMessage';
import { EmptyState } from './EmptyState';
import { UserMessage } from './UserMessage';

/** Renders messages and keeps the newest one in view. */
export const ChatThread = () => {
  const { messages, hasMessages } = useChatState();
  const endRef = useScrollIntoView<HTMLDivElement>(messages);

  if (!hasMessages) return <EmptyState />;

  return (
    <div className="space-y-4 p-4 sm:p-6" aria-live="polite">
      {mapArray(messages, (message) =>
        message.role === 'user' ? (
          <UserMessage key={message.id} text={message.text} />
        ) : (
          <AssistantMessage key={message.id} message={message} />
        ),
      )}
      <div ref={endRef} />
    </div>
  );
};
