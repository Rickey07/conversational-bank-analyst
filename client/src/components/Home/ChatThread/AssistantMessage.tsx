/**
 * @file Assistant reply: pending spinner, error with retry, or the full Answer.
 */

import { UI_TEXT } from '../../../data/ui-text';
import { useChatActions } from '../../../hooks/useChatActions';
import type { AssistantMessage as AssistantMessageType } from '../../../types/chat.types';
import { Button } from '../../common/Button';
import { ErrorMessage } from '../../common/ErrorMessage';
import { Spinner } from '../../common/Spinner';
import { Answer } from '../Answer/Answer';

/** Chooses what to render from the message status. */
export const AssistantMessage = ({ message }: { message: AssistantMessageType }) => {
  const { askQuestion } = useChatActions();

  switch (message.status) {
    case 'pending':
      return <Spinner label={UI_TEXT.pending} />;
    case 'success':
      return <Answer result={message.result} />;
    case 'error':
      return (
        <ErrorMessage
          title={UI_TEXT.errors.title}
          message={message.error.message}
          details={message.error.details?.map((detail) => detail.message)}
          action={
            <Button variant="secondary" size="sm" onClick={() => askQuestion(message.request)}>
              {UI_TEXT.retry}
            </Button>
          }
        />
      );
  }
};
