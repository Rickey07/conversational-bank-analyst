/**
 * @file Query-planner prompt (versioned). Teaches a real LLM the schema catalog and the QuerySpec format.
 * The LLM is asked for JSON only; it is never asked for (or allowed to send) SQL.
 * Any change here MUST bump PROMPT_VERSION and pass the regression suite (npm run eval:prompts).
 */

import { AGGREGATE_FNS, FILTER_OPS, QUERY_LIMITS, VISUALIZATION_TYPES } from '../data/query.constants.js';
import { SCHEMA_CATALOG, TABLE_NAMES, type ColumnDef } from '../data/schema-catalog.js';

/** One line per column: name, type and allowed values. */
const describeColumn = (name: string, def: ColumnDef): string => {
  const values = def.values ? ` one of [${def.values.join(', ')}]` : '';
  const note = def.description ? ` (${def.description})` : '';
  return `    - ${name}: ${def.type}${values}${note}`;
};

/** Describes every table, its columns and allowed joins. */
const describeCatalog = (): string =>
  TABLE_NAMES.map((table) => {
    const def = SCHEMA_CATALOG[table];
    const columns = Object.entries(def.columns).map(([name, column]) => describeColumn(name, column));
    const joins = Object.keys(def.joins);
    return [
      `- ${table}: ${def.description}`,
      ...columns,
      `    joins allowed: ${joins.length > 0 ? joins.join(', ') : 'none'}`,
    ].join('\n');
  }).join('\n');

const EXAMPLE = JSON.stringify({
  title: 'Top branches by credit volume',
  spec: {
    table: 'transactions',
    join: 'branches',
    metrics: [{ fn: 'sum', column: 'amount', alias: 'credit_volume' }],
    dimensions: ['branches.name'],
    filters: [{ column: 'txn_type', op: 'eq', value: 'CREDIT' }],
    orderBy: [{ column: 'credit_volume', direction: 'desc' }],
    limit: 10,
    visualization: 'bar',
  },
});

/** Bump on every prompt change (semver: major = output format change, minor = new rules/examples, patch = wording). */
export const PROMPT_VERSION = '1.0.0';

/** Full system prompt (built once, it only depends on static catalog data). */
const SYSTEM_PROMPT = `You convert banking business questions into a JSON query plan. You NEVER write SQL.

Tables:
${describeCatalog()}

Respond with ONLY one JSON object, no markdown, in one of these shapes:
1) {"title": string, "spec": QuerySpec}
2) {"unsupported": true, "reason": string}  (when the question cannot be answered from these tables)

QuerySpec:
- table: one of [${TABLE_NAMES.join(', ')}]
- join (optional): one table listed under "joins allowed"; reference its columns as "table.column"
- metrics: 1-${QUERY_LIMITS.maxMetrics} items {fn, column, alias?}; fn one of [${AGGREGATE_FNS.join(', ')}]; column "*" only with "count"; do not mix "none" with aggregates
- dimensions (optional): up to ${QUERY_LIMITS.maxDimensions} columns to GROUP BY (requires aggregate metrics)
- filters (optional): {column, op, value}; op one of [${FILTER_OPS.join(', ')}]; "in" takes an array, "between" a 2-item array; dates are "YYYY-MM-DD", months "YYYY-MM"
- orderBy (optional): [{column, direction: "asc"|"desc"}]; when aggregating, use a metric alias or dimension
- limit (optional): 1-${QUERY_LIMITS.maxRowLimit}
- visualization: one of [${VISUALIZATION_TYPES.join(', ')}]: kpi for single totals, line for trends over months, bar for comparing categories, table for record lists

Amounts are in INR. Only count successful transactions (status = SUCCESS) for volumes unless asked otherwise.

Example: ${EXAMPLE}`;

export const QUERY_PLANNER_PROMPT = {
  id: 'query-planner',
  version: PROMPT_VERSION,
  system: SYSTEM_PROMPT,
} as const;
