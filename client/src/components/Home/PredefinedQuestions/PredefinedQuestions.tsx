/**
 * @file Sidebar of suggested questions, rendered from config (data/predefined-questions.ts) and grouped by category.
 */

import { QUESTION_CATEGORIES } from '../../../data/predefined-questions';
import { UI_TEXT } from '../../../data/ui-text';
import { mapArray } from '../../../lib/array';
import { QuestionCategoryGroup } from './QuestionCategoryGroup';

/** Lists every question category. */
export const PredefinedQuestions = () => (
  <nav aria-label={UI_TEXT.suggestionsTitle} className="space-y-5">
    <h2 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{UI_TEXT.suggestionsTitle}</h2>
    {mapArray(QUESTION_CATEGORIES, (category) => (
      <QuestionCategoryGroup key={category.id} category={category} />
    ))}
  </nav>
);
