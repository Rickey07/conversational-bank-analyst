/**
 * @file Query scope: which tables a query may touch, column resolution against the catalog, and JOIN generation.
 */

import { invalidQuerySpecError } from '../app-error.js';
import { getOwnValue } from '../object.js';
import { quoteIdentifier } from './identifiers.js';
import {
  SCHEMA_CATALOG,
  type ColumnDef,
  type JoinDef,
  type TableName,
} from '../../data/schema-catalog.js';

/** The tables a single query may touch: the base table plus at most one allowlisted join. */
export type QueryScope = {
  base: TableName;
  join?: { table: TableName; def: JoinDef };
};

export type ResolvedColumn = {
  ref: string;
  table: TableName;
  column: string;
  def: ColumnDef;
  sql: string;
};

/** Builds the scope for a base table and an optional allowlisted join. */
export const createScope = (base: TableName, joinTable?: TableName): QueryScope => {
  if (!joinTable) return { base };
  if (joinTable === base) throw invalidQuerySpecError(`Cannot join "${base}" to itself`);

  const def = getOwnValue(SCHEMA_CATALOG[base].joins, joinTable);
  if (!def) throw invalidQuerySpecError(`"${base}" cannot be joined with "${joinTable}"`);
  return { base, join: { table: joinTable, def } };
};

/** Lists the tables a column reference may point to. */
const tablesInScope = (scope: QueryScope): TableName[] =>
  scope.join ? [scope.base, scope.join.table] : [scope.base];

/** Turns "amount" / "branches.name" into trusted SQL, or rejects it. */
export const resolveColumn = (scope: QueryScope, ref: string): ResolvedColumn => {
  const [first, second] = ref.split('.');
  const tableName = second === undefined ? scope.base : first;
  const column = second ?? first;

  const table = tablesInScope(scope).find((name) => name === tableName);
  if (!table || !column) {
    throw invalidQuerySpecError(`Column "${ref}" is not available in this query`);
  }

  const def = getOwnValue(SCHEMA_CATALOG[table].columns, column);
  if (!def) throw invalidQuerySpecError(`Unknown column "${ref}"`);

  const qualifier = quoteIdentifier(table);
  const sql = def.expression ? def.expression(qualifier) : `${qualifier}.${quoteIdentifier(column)}`;
  return { ref, table, column, def, sql };
};

/** Builds the INNER JOIN clause from the catalog relationship. */
export const buildJoinClause = (scope: QueryScope): string => {
  if (!scope.join) return '';
  const { table, def } = scope.join;
  const base = quoteIdentifier(scope.base);
  const joined = quoteIdentifier(table);
  return `INNER JOIN ${joined} ON ${base}.${quoteIdentifier(def.localKey)} = ${joined}.${quoteIdentifier(def.foreignKey)}`;
};
