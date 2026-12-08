/**
 * @file Unit tests for the QuerySpec → SQL compiler, including the safety guarantees.
 */

import { describe, expect, it } from 'vitest';
import { isAppError } from '../src/lib/app-error.js';
import { buildSelectQuery } from '../src/lib/sql/query-builder.js';
import { querySpecSchema, type QuerySpecInput } from '../src/lib/validation/query-spec.schema.js';

/** Parses (applies defaults) then compiles a spec, like the service does. */
const build = (spec: QuerySpecInput) => buildSelectQuery(querySpecSchema.parse(spec));

/** Asserts that compiling the spec is rejected as an invalid query spec. */
const expectRejected = (spec: QuerySpecInput, reason: RegExp) => {
  try {
    build(spec);
    expect.unreachable('spec should have been rejected');
  } catch (error) {
    expect(isAppError(error) && error.errorCode).toBe('INVALID_QUERY_SPEC');
    expect(JSON.stringify((error as { details?: unknown }).details)).toMatch(reason);
  }
};

describe('buildSelectQuery', () => {
  it('builds a grouped, joined, parameterised SELECT', () => {
    const { sql, params, columns } = build({
      table: 'transactions',
      join: 'branches',
      metrics: [{ fn: 'sum', column: 'amount', alias: 'credit_volume' }],
      dimensions: ['branches.name'],
      filters: [{ column: 'txn_type', op: 'eq', value: 'credit' }],
      orderBy: [{ column: 'credit_volume', direction: 'desc' }],
      limit: 5,
    });

    expect(sql).toBe(
      'SELECT "branches"."name" AS "branches_name", ROUND(SUM("transactions"."amount"), 2) AS "credit_volume" ' +
        'FROM "transactions" INNER JOIN "branches" ON "transactions"."branch_id" = "branches"."id" ' +
        'WHERE "transactions"."txn_type" = ? GROUP BY "branches"."name" ORDER BY "credit_volume" DESC LIMIT ?',
    );
    expect(params).toEqual(['CREDIT', 5]); // categorical value canonicalised, limit bound as a parameter
    expect(columns.map((column) => column.role)).toEqual(['dimension', 'measure']);
  });

  it('never interpolates filter values into SQL', () => {
    const injection = "x' OR 1=1; DROP TABLE customers; --";
    const { sql, params } = build({
      table: 'customers',
      metrics: [{ fn: 'none', column: 'full_name' }],
      filters: [{ column: 'full_name', op: 'like', value: injection }],
    });
    expect(sql).not.toContain('DROP');
    expect(params[0]).toBe(`%${injection}%`);
  });

  it('rejects columns that are not in the catalog', () => {
    expectRejected({ table: 'customers', metrics: [{ fn: 'none', column: 'password' }] }, /Unknown column/);
  });

  it('rejects prototype-pollution style column names', () => {
    expectRejected({ table: 'customers', metrics: [{ fn: 'none', column: 'constructor' }] }, /Unknown column/);
  });

  it('rejects joins that are not allowlisted', () => {
    expectRejected(
      { table: 'branches', join: 'transactions', metrics: [{ fn: 'count', column: '*' }] },
      /cannot be joined/,
    );
  });

  it('rejects columns from a table outside the query scope', () => {
    expectRejected({ table: 'transactions', metrics: [{ fn: 'none', column: 'branches.name' }] }, /not available/);
  });

  it('rejects aggregates that do not fit the column type', () => {
    expectRejected({ table: 'customers', metrics: [{ fn: 'sum', column: 'segment' }] }, /numeric column/);
  });

  it('rejects mixing raw columns with aggregates', () => {
    expectRejected(
      {
        table: 'transactions',
        metrics: [
          { fn: 'none', column: 'channel' },
          { fn: 'sum', column: 'amount' },
        ],
      },
      /cannot be mixed/,
    );
  });

  it('rejects values outside a categorical column allowlist', () => {
    expectRejected(
      { table: 'applications', metrics: [{ fn: 'count', column: '*' }], filters: [{ column: 'status', op: 'eq', value: 'HACKED' }] },
      /not a valid value/,
    );
  });

  it('rejects specs that try to smuggle SQL through identifiers (schema level)', () => {
    const result = querySpecSchema.safeParse({
      table: 'customers',
      metrics: [{ fn: 'none', column: 'id; DELETE FROM customers' }],
    });
    expect(result.success).toBe(false);
  });

  it('caps the row limit', () => {
    expect(querySpecSchema.safeParse({ table: 'customers', metrics: [{ fn: 'count', column: '*' }], limit: 100000 }).success).toBe(false);
  });
});
