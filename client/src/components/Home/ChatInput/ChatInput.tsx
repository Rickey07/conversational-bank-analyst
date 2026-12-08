/**
 * @file Question input. Uses an uncontrolled textarea and a React 19 form action,
 * so typing does not re-render anything; validation runs on submit.
 */

import { useState, type KeyboardEvent } from 'react';
import { QUESTION_LIMITS } from '../../../data/app.constants';
import { UI_TEXT } from '../../../data/ui-text';
import { useChatActions } from '../../../hooks/useChatActions';
import { useChatState } from '../../../hooks/useChatState';
import { toAskInput } from '../../../lib/chat';
import { Button } from '../../common/Button';

const QUESTION_FIELD = 'question';

/** Enter submits, Shift+Enter inserts a newline. */
const submitOnEnter = (event: KeyboardEvent<HTMLTextAreaElement>) => {
  if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
  event.preventDefault();
  event.currentTarget.form?.requestSubmit();
};

/** Chat composer with inline validation feedback. */
export const ChatInput = () => {
  const { askQuestion } = useChatActions();
  const { isAsking } = useChatState();
  const [error, setError] = useState<string | null>(null);

  /** Form action: validates, then asks. React resets the form afterwards. */
  const submit = (formData: FormData) => {
    const input = toAskInput(String(formData.get(QUESTION_FIELD) ?? ''));
    setError(input ? null : UI_TEXT.input.tooShort);
    if (input) void askQuestion(input);
  };

  return (
    <form action={submit} className="border-t border-slate-200 bg-white p-3 sm:p-4">
      <label htmlFor={QUESTION_FIELD} className="sr-only">
        {UI_TEXT.input.label}
      </label>
      <div className="flex items-end gap-2">
        <textarea
          id={QUESTION_FIELD}
          name={QUESTION_FIELD}
          rows={2}
          maxLength={QUESTION_LIMITS.maxLength}
          placeholder={UI_TEXT.input.placeholder}
          onKeyDown={submitOnEnter}
          aria-invalid={Boolean(error)}
          aria-describedby="question-hint"
          className="min-h-11 flex-1 resize-none rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
        />
        <Button type="submit" disabled={isAsking}>
          {UI_TEXT.input.submit}
        </Button>
      </div>
      <p id="question-hint" className={`mt-1.5 text-xs ${error ? 'text-red-600' : 'text-slate-400'}`}>
        {error ?? UI_TEXT.input.hint}
      </p>
    </form>
  );
};
