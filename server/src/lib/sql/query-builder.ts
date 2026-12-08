/**
 * @file QuerySpec → SQL compiler. The only place SELECT statements are assembled.
 */

import { findDuplicates } from '../array.js';
import { invalidQuerySpecError } from '../app-error.js';
import type { QuerySpec } from '../validation/query-spec.schema.js';
import type { ResultColumn, SqlValue } from '../../types/query.types.js';
import { buildWhereClause } from './filters.js';
import { quoteIdentifier } from './identifiers.js';
import { buildDimension, buildMetric, isAggregate, toSelectSql, type BuiltSelectItem } from './metrics.js';
import { buildJoinClause, createScope, resolveColumn, type QueryScope } from './scope.js';

export type BuiltQuery = {
  sql: string;
  params: SqlValue[];
  columns: ResultColumn[];
};

/** Checks aggregate/grouping rules and output alias uniqueness. */
const assertValidShape = (spec: QuerySpec, dimensions: BuiltSelectItem[], metrics: BuiltSelectItem[]) => {
  const aggregates = spec.metrics.filter((metric) => isAggregate(metric.fn));
  const hasAggregates = aggregates.length > 0;

  if (hasAggregates && aggregates.length !== spec.metrics.length) {
    throw invalidQuerySpecError('Raw columns cannot be mixed with aggregates; use "dimensions" to group');
  }
  if (!hasAggregates && dimensions.length > 0) {
    throw invalidQuerySpecError('"dimensions" require at least one aggregate metric');
  }

  const duplicates = findDuplicates([...dimensions, ...metrics].map((item) => item.alias));
  if (duplicates.length > 0) throw invalidQuerySpecError(`Duplicate output column(s): ${duplicates.join(', ')}`);
};

/** Builds ORDER BY from aliases or allowlisted columns. */
const buildOrderByClause = (scope: QueryScope, spec: QuerySpec, selected: BuiltSelectItem[]): string => {
  if (spec.orderBy.length === 0) return '';
  const isAggregated = spec.metrics.some((metric) => isAggregate(metric.fn));

  const parts = spec.orderBy.map(({ column, direction }) => {
    const selectedItem = selected.find((item) => item.alias === column || item.alias === column.replace('.', '_'));
    if (selectedItem) return `${quoteIdentifier(selectedItem.alias)} ${direction.toUpperCase()}`;
    if (isAggregated) throw invalidQuerySpecError(`Order by "${column}" must reference a selected column or alias`);
    return `${resolveColumn(scope, column).sql} ${direction.toUpperCase()}`;
  });
  return `ORDER BY ${parts.join(', ')}`;
};

/**
 * Compiles a validated QuerySpec into ONE parameterised SELECT statement.
 * Identifiers come only from the schema catalog; every value is a bound parameter.
 */
export const buildSelectQuery = (spec: QuerySpec): BuiltQuery => {
  const scope = createScope(spec.table, spec.join);
  const dimensions = spec.dimensions.map((ref) => buildDimension(scope, ref));
  const metrics = spec.metrics.map((metric) => buildMetric(scope, metric));
  assertValidShape(spec, dimensions, metrics);

  const selected = [...dimensions, ...metrics];
  const where = buildWhereClause(scope, spec.filters);
  const groupBy = dimensions.length > 0 ? `GROUP BY ${dimensions.map((item) => item.sql).join(', ')}` : '';

  const sql = [
    `SELECT ${selected.map(toSelectSql).join(', ')}`,
    `FROM ${quoteIdentifier(spec.table)}`,
    buildJoinClause(scope),
    where.sql,
    groupBy,
    buildOrderByClause(scope, spec, selected),
    'LIMIT ?',
  ]
    .filter(Boolean)
    .join(' ');

  return {
    sql,
    params: [...where.params, spec.limit],
    columns: selected.map(({ alias, label, format, role }) => ({ key: alias, label, format, role })),
  };
};
