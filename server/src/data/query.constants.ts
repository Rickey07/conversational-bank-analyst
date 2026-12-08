/**
 * @file Query-spec constants: size limits, allowed aggregate functions, filter operators and visualization types.
 */

export const QUERY_LIMITS = {
  defaultRowLimit: 100,
  maxRowLimit: 500,
  maxMetrics: 6,
  maxDimensions: 2,
  maxFilters: 10,
  maxOrderBy: 3,
  maxInValues: 50,
  maxStringValueLength: 100,
} as const;

export const QUESTION_LIMITS = {
  minLength: 3,
  maxLength: 500,
  maxEncryptedKeyLength: 512,
} as const;

export const AGGREGATE_FNS = ['none', 'count', 'count_distinct', 'sum', 'avg', 'min', 'max'] as const;
export type AggregateFn = (typeof AGGREGATE_FNS)[number];

export const COMPARISON_OPS = ['eq', 'neq', 'gt', 'gte', 'lt', 'lte'] as const;
export const FILTER_OPS = [...COMPARISON_OPS, 'in', 'between', 'like'] as const;
export type FilterOp = (typeof FILTER_OPS)[number];

/** Operators that only make sense on ordered (number / date) columns. */
export const RANGE_OPS: readonly FilterOp[] = ['gt', 'gte', 'lt', 'lte', 'between'];

export const SQL_OPERATORS: Record<(typeof COMPARISON_OPS)[number], string> = {
  eq: '=',
  neq: '<>',
  gt: '>',
  gte: '>=',
  lt: '<',
  lte: '<=',
};

export const SORT_DIRECTIONS = ['asc', 'desc'] as const;

export const VISUALIZATION_TYPES = ['text', 'table', 'kpi', 'bar', 'line'] as const;
export type VisualizationType = (typeof VISUALIZATION_TYPES)[number];

export const AGGREGATE_LABELS: Record<AggregateFn, string> = {
  none: '',
  count: 'Number of',
  count_distinct: 'Unique',
  sum: 'Total',
  avg: 'Average',
  min: 'Lowest',
  max: 'Highest',
};
