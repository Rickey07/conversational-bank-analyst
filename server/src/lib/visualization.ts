/**
 * @file Decides how a result is displayed: honours the requested visualization when the data shape
 * supports it, otherwise falls back to a heuristic.
 */

import type { VisualizationType } from '../data/query.constants.js';
import type { ResultColumn, Visualization } from '../types/query.types.js';

const TIME_FORMATS = new Set(['month', 'date']);

/** Keys of columns with the given role. */
const keysByRole = (columns: readonly ResultColumn[], role: ResultColumn['role']): string[] =>
  columns.filter((column) => column.role === role).map((column) => column.key);

/** Picks a sensible chart type purely from the result shape. */
const inferType = (columns: readonly ResultColumn[], rowCount: number): VisualizationType => {
  const dimensions = columns.filter((column) => column.role === 'dimension');
  const measures = keysByRole(columns, 'measure');
  if (dimensions.length === 0 && measures.length > 0 && rowCount <= 1) return 'kpi';
  if (dimensions[0] && measures.length > 0) return TIME_FORMATS.has(dimensions[0].format) ? 'line' : 'bar';
  return 'table';
};

/** True when the requested type can actually render this data shape. */
const isCompatible = (type: VisualizationType, columns: readonly ResultColumn[], rowCount: number): boolean => {
  const hasDimension = keysByRole(columns, 'dimension').length > 0;
  const hasMeasure = keysByRole(columns, 'measure').length > 0;
  switch (type) {
    case 'bar':
    case 'line':
      return hasDimension && hasMeasure;
    case 'kpi':
      return !hasDimension && hasMeasure && rowCount <= 1;
    case 'table':
    case 'text':
      return true;
  }
};

/** Resolves the final visualization config sent to the UI. */
export const resolveVisualization = (
  requested: VisualizationType | undefined,
  columns: readonly ResultColumn[],
  rowCount: number,
  title: string,
): Visualization => {
  const type = requested && isCompatible(requested, columns, rowCount) ? requested : inferType(columns, rowCount);
  if (type !== 'bar' && type !== 'line') return { type, title };
  return { type, title, xKey: keysByRole(columns, 'dimension')[0], yKeys: keysByRole(columns, 'measure') };
};
