/**
 * @file A single suggested question; clicking asks it with its (encrypted) question key.
 */

import { ANSWER_VIEW_CONFIG } from '../../../data/answer-views';
import { useChatActions } from '../../../hooks/useChatActions';
import { useChatState } from '../../../hooks/useChatState';
import { predefinedToAskInput } from '../../../lib/chat';
import type { PredefinedQuestion } from '../../../types/ui.types';

/** Full-width button showing the question and the kind of answer it returns. */
export const QuestionButton = ({ question }: { question: PredefinedQuestion }) => {
  const { askQuestion } = useChatActions();
  const { isAsking } = useChatState();

  return (
    <button
      type="button"
      disabled={isAsking}
      onClick={() => askQuestion(predefinedToAskInput(question))}
      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <span className="block">{question.question}</span>
      <span className="text-xs text-slate-400">{ANSWER_VIEW_CONFIG[question.visualization].label}</span>
    </button>
  );
};
