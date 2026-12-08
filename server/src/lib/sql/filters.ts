/**
 * @file Builds the parameterised WHERE clause from spec filters.
 */

import { RANGE_OPS, SQL_OPERATORS } from '../../data/query.constants.js';
import type { SqlValue } from '../../types/query.types.js';
import { invalidQuerySpecError } from '../app-error.js';
import type { QueryFilter } from '../validation/query-spec.schema.js';
import { resolveColumn, type QueryScope, type ResolvedColumn } from './scope.js';

type Scalar = string | number | boolean;
export type WhereClause = { sql: string; params: SqlValue[] };

/** Coerces a filter value to the column's type and canonicalises categorical values. */
const normalizeValue = (column: ResolvedColumn, value: Scalar): SqlValue => {
  if (typeof value === 'boolean') return value ? 1 : 0; // better-sqlite3 cannot bind booleans

  if (column.def.type === 'number') {
    const numeric = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(numeric)) {
      throw invalidQuerySpecError(`"${column.ref}" expects a number, received "${value}"`);
    }
    return numeric;
  }

  const text = String(value);
  if (!column.def.values) return text;

  const canonical = column.def.values.find((allowed) => allowed.toLowerCase() === text.toLowerCase());
  if (!canonical) {
    throw invalidQuerySpecError(`"${text}" is not a valid value for "${column.ref}" (${column.def.values.join(', ')})`);
  }
  return canonical;
};

/** Escapes LIKE wildcards so user text is matched literally. */
const escapeLike = (value: string): string => value.replace(/[\\%_]/g, (char) => `\\${char}`);

/** Builds a single parameterised condition for one filter. */
const buildCondition = (scope: QueryScope, filter: QueryFilter): WhereClause => {
  const column = resolveColumn(scope, filter.column);

  if (RANGE_OPS.includes(filter.op) && column.def.type === 'text' && column.def.format !== 'month') {
    throw invalidQuerySpecError(`"${filter.op}" cannot be used on text column "${column.ref}"`);
  }

  switch (filter.op) {
    case 'in': {
      const params = filter.value.map((value) => normalizeValue(column, value));
      return { sql: `${column.sql} IN (${params.map(() => '?').join(', ')})`, params };
    }
    case 'between':
      return {
        sql: `${column.sql} BETWEEN ? AND ?`,
        params: [normalizeValue(column, filter.value[0]), normalizeValue(column, filter.value[1])],
      };
    case 'like':
      if (column.def.type !== 'text') throw invalidQuerySpecError(`"like" needs a text column, "${column.ref}" is not`);
      return { sql: `${column.sql} LIKE ? ESCAPE '\\'`, params: [`%${escapeLike(filter.value)}%`] };
    default:
      return { sql: `${column.sql} ${SQL_OPERATORS[filter.op]} ?`, params: [normalizeValue(column, filter.value)] };
  }
};

/** Joins all filter conditions with AND. */
export const buildWhereClause = (scope: QueryScope, filters: readonly QueryFilter[]): WhereClause => {
  if (filters.length === 0) return { sql: '', params: [] };
  const conditions = filters.map((filter) => buildCondition(scope, filter));
  return {
    sql: `WHERE ${conditions.map((condition) => condition.sql).join(' AND ')}`,
    params: conditions.flatMap((condition) => condition.params),
  };
};
