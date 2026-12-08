/**
 * @file Generates the plain-English summary that accompanies every result (deterministic, no LLM needed).
 */

import { MESSAGES } from '../data/messages.js';
import type { ResultColumn, ResultRow, Visualization } from '../types/query.types.js';
import { findElement } from './array.js';
import { formatValue } from './format.js';

type AnswerInput = {
  visualization: Visualization;
  columns: readonly ResultColumn[];
  rows: readonly ResultRow[];
};

/** Looks up a column definition by its output key. */
const columnByKey = (columns: readonly ResultColumn[], key: string | undefined) =>
  key ? findElement(columns, (column) => column.key === key) : undefined;

/** "Total Amount: ₹1,23,456, Number of Transactions: 1,380" */
const describeKpi = ({ columns, rows }: AnswerInput): string =>
  columns.map((column) => `${column.label}: ${formatValue(rows[0]?.[column.key], column.format)}`).join(', ') + '.';

/** Highlights the top category of a bar chart. */
const describeBar = ({ visualization, columns, rows }: AnswerInput): string => {
  const x = columnByKey(columns, visualization.xKey);
  const y = columnByKey(columns, visualization.yKeys?.[0]);
  if (!x || !y) return `Found ${rows.length} groups.`;
  const top = rows.reduce((best, row) => (Number(row[y.key] ?? 0) > Number(best[y.key] ?? 0) ? row : best));
  return `Across ${rows.length} ${x.label.toLowerCase()} values, the highest ${y.label.toLowerCase()} is ${String(top[x.key])} at ${formatValue(top[y.key], y.format)}.`;
};

/** Describes the start-to-end movement of a line chart. */
const describeLine = ({ visualization, columns, rows }: AnswerInput): string => {
  const x = columnByKey(columns, visualization.xKey);
  const y = columnByKey(columns, visualization.yKeys?.[0]);
  const first = rows[0];
  const last = rows[rows.length - 1];
  if (!x || !y || !first || !last) return `Found ${rows.length} data points.`;
  return `${y.label} moved from ${formatValue(first[y.key], y.format)} in ${String(first[x.key])} to ${formatValue(last[y.key], y.format)} in ${String(last[x.key])} across ${rows.length} periods.`;
};

/** Builds the textual answer for a query result. */
export const buildAnswerText = (input: AnswerInput): string => {
  if (input.rows.length === 0) return MESSAGES.noRows;
  switch (input.visualization.type) {
    case 'kpi':
      return describeKpi(input);
    case 'bar':
      return describeBar(input);
    case 'line':
      return describeLine(input);
    default:
      return `Found ${input.rows.length} record${input.rows.length === 1 ? '' : 's'}.`;
  }
};
