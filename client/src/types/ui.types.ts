/**
 * @file UI configuration types used by the config-driven components.
 */

import type { QueryResult, VisualizationType } from './api.types';

export type CopyActionId = 'answer' | 'data' | 'chart';

export type CopyActionConfig = { id: CopyActionId; label: string; copiedLabel: string };

export type AnswerViewConfig = {
  label: string;
  copyActions: readonly CopyActionId[];
  /** Offer a "Show data" table toggle (accessibility: charts always have a table view). */
  showDataToggle: boolean;
};

export type AnswerViewProps = { result: QueryResult };

export type PredefinedQuestion = {
  key: string;
  question: string;
  category: QuestionCategoryId;
  visualization: VisualizationType;
};

export type QuestionCategoryId = 'about' | 'transactions' | 'applications' | 'customers';

export type QuestionCategory = { id: QuestionCategoryId; label: string };
