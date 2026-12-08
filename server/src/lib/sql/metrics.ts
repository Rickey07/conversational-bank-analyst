/**
 * @file Builds SELECT items (metrics and dimensions) with labels and formats for the result columns.
 */

import { AGGREGATE_LABELS, type AggregateFn } from '../../data/query.constants.js';
import { SCHEMA_CATALOG, type ValueFormat } from '../../data/schema-catalog.js';
import type { ColumnRole } from '../../types/query.types.js';
import { invalidQuerySpecError } from '../app-error.js';
import type { QueryMetric } from '../validation/query-spec.schema.js';
import { humanize } from '../string.js';
import { quoteIdentifier, toAlias } from './identifiers.js';
import { resolveColumn, type QueryScope, type ResolvedColumn } from './scope.js';

export type BuiltSelectItem = {
  alias: string;
  sql: string;
  label: string;
  format: ValueFormat;
  role: ColumnRole;
};

const NUMERIC_ONLY: readonly AggregateFn[] = ['sum', 'avg'];
const ORDERED_ONLY: readonly AggregateFn[] = ['min', 'max'];
const COUNTS: readonly AggregateFn[] = ['count', 'count_distinct'];

/** True for every aggregate function except "none". */
export const isAggregate = (fn: AggregateFn): boolean => fn !== 'none';

/** Rejects aggregates that do not fit the column type (e.g. SUM on text). */
const assertCompatible = (fn: AggregateFn, column: ResolvedColumn) => {
  if (NUMERIC_ONLY.includes(fn) && column.def.type !== 'number') {
    throw invalidQuerySpecError(`"${fn}" needs a numeric column, "${column.ref}" is ${column.def.type}`);
  }
  if (ORDERED_ONLY.includes(fn) && column.def.type === 'text') {
    throw invalidQuerySpecError(`"${fn}" needs a number or date column, "${column.ref}" is text`);
  }
};

/** Wraps column SQL in the aggregate function. */
const aggregateSql = (fn: AggregateFn, columnSql: string): string => {
  switch (fn) {
    case 'none':
      return columnSql;
    case 'count':
      return `COUNT(${columnSql})`;
    case 'count_distinct':
      return `COUNT(DISTINCT ${columnSql})`;
    case 'avg':
      return `ROUND(AVG(${columnSql}), 2)`;
    case 'sum':
      return `ROUND(SUM(${columnSql}), 2)`;
    case 'min':
      return `MIN(${columnSql})`;
    case 'max':
      return `MAX(${columnSql})`;
  }
};

/** Builds the COUNT(*) metric. */
const buildCountAll = (scope: QueryScope, alias: string | undefined): BuiltSelectItem => ({
  alias: alias ?? 'record_count',
  sql: 'COUNT(*)',
  label: alias ? humanize(alias) : `${AGGREGATE_LABELS.count} ${SCHEMA_CATALOG[scope.base].label}`,
  format: 'number',
  role: 'measure',
});

/** Builds one metric select item from the spec. */
export const buildMetric = (scope: QueryScope, metric: QueryMetric): BuiltSelectItem => {
  if (metric.column === '*') {
    if (metric.fn !== 'count') throw invalidQuerySpecError('"*" can only be used with "count"');
    return buildCountAll(scope, metric.alias);
  }

  const column = resolveColumn(scope, metric.column);
  assertCompatible(metric.fn, column);

  const baseAlias = toAlias(metric.column);
  const alias = metric.alias ?? (metric.fn === 'none' ? baseAlias : `${metric.fn}_${baseAlias}`);
  const derivedLabel = metric.fn === 'none' ? column.def.label : `${AGGREGATE_LABELS[metric.fn]} ${column.def.label}`;
  const label = metric.alias ? humanize(metric.alias) : derivedLabel;

  return {
    alias,
    sql: aggregateSql(metric.fn, column.sql),
    label,
    format: COUNTS.includes(metric.fn) ? 'number' : column.def.format,
    role: metric.fn === 'none' ? 'attribute' : 'measure',
  };
};

/** Builds one GROUP BY dimension select item. */
export const buildDimension = (scope: QueryScope, ref: string): BuiltSelectItem => {
  const column = resolveColumn(scope, ref);
  return { alias: toAlias(ref), sql: column.sql, label: column.def.label, format: column.def.format, role: 'dimension' };
};

/** Renders "expr AS alias". */
export const toSelectSql = (item: BuiltSelectItem): string => `${item.sql} AS ${quoteIdentifier(item.alias)}`;
