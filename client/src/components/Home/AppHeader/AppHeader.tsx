/**
 * @file Top bar: app name, tagline and the "New chat" action.
 */

import { UI_TEXT } from '../../../data/ui-text';
import { useChatActions } from '../../../hooks/useChatActions';
import { useChatState } from '../../../hooks/useChatState';
import { Button } from '../../common/Button';

/** Header with a reset button that appears once a conversation exists. */
export const AppHeader = () => {
  const { hasMessages, isAsking } = useChatState();
  const { clearChat } = useChatActions();

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">{UI_TEXT.appName}</h1>
          <p className="hidden text-sm text-slate-500 sm:block">{UI_TEXT.tagline}</p>
        </div>
        {hasMessages && (
          <Button variant="secondary" onClick={clearChat} disabled={isAsking}>
            {UI_TEXT.newChat}
          </Button>
        )}
      </div>
    </header>
  );
};
