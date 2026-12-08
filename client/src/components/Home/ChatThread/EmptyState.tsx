/**
 * @file Welcome panel shown before the first question.
 */

import { UI_TEXT } from '../../../data/ui-text';

/** Centered intro text. */
export const EmptyState = () => (
  <div className="flex h-full flex-col items-center justify-center p-8 text-center">
    <h2 className="text-xl font-semibold text-slate-800">{UI_TEXT.emptyState.title}</h2>
    <p className="mt-2 max-w-md text-sm text-slate-500">{UI_TEXT.emptyState.body}</p>
  </div>
);
