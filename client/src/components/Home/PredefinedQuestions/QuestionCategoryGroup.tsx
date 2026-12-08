/**
 * @file One category of suggested questions.
 */

import { mapArray } from '../../../lib/array';
import { questionsInCategory } from '../../../lib/chat';
import type { QuestionCategory } from '../../../types/ui.types';
import { QuestionButton } from './QuestionButton';

/** Heading plus the questions that belong to the category. */
export const QuestionCategoryGroup = ({ category }: { category: QuestionCategory }) => (
  <section>
    <h3 className="mb-2 text-sm font-medium text-slate-700">{category.label}</h3>
    <ul className="space-y-1.5">
      {mapArray(questionsInCategory(category.id), (question) => (
        <li key={question.key}>
          <QuestionButton question={question} />
        </li>
      ))}
    </ul>
  </section>
);
