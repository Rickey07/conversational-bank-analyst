/**
 * @file Config for each visualization type: which copy actions it offers and whether it has a data toggle.
 * Components read this instead of branching on the type.
 */

import type { VisualizationType } from '../types/api.types';
import type { AnswerViewConfig, CopyActionConfig, CopyActionId } from '../types/ui.types';

export const ANSWER_VIEW_CONFIG: Record<VisualizationType, AnswerViewConfig> = {
  text: { label: 'Text answer', copyActions: ['answer'], showDataToggle: false },
  kpi: { label: 'KPI', copyActions: ['answer', 'data'], showDataToggle: false },
  table: { label: 'Table', copyActions: ['answer', 'data'], showDataToggle: false },
  bar: { label: 'Bar chart', copyActions: ['answer', 'data', 'chart'], showDataToggle: true },
  line: { label: 'Line chart', copyActions: ['answer', 'data', 'chart'], showDataToggle: true },
};

export const COPY_ACTIONS: Record<CopyActionId, CopyActionConfig> = {
  answer: { id: 'answer', label: 'Copy answer', copiedLabel: 'Answer copied' },
  data: { id: 'data', label: 'Copy data', copiedLabel: 'Data copied' },
  chart: { id: 'chart', label: 'Copy chart', copiedLabel: 'Chart copied' },
};
