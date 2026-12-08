/**
 * @file Maps each visualization type to the component that renders it (config-driven UI).
 * `text` has no extra view: the TextAnswer summary is the whole answer.
 * Chart views are lazy-loaded so Recharts is only downloaded when a chart is first shown.
 */

import { lazy, type ComponentType } from 'react';
import type { VisualizationType } from '../../../types/api.types';
import type { AnswerViewProps } from '../../../types/ui.types';
import { DataTable } from './DataTable';
import { KpiView } from './KpiView';

const BarChartView = lazy(() => import('./BarChartView').then((module) => ({ default: module.BarChartView })));
const LineChartView = lazy(() => import('./LineChartView').then((module) => ({ default: module.LineChartView })));

export const ANSWER_VIEW_COMPONENTS: Record<VisualizationType, ComponentType<AnswerViewProps> | null> = {
  text: null,
  kpi: KpiView,
  table: DataTable,
  bar: BarChartView,
  line: LineChartView,
};
