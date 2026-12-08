/**
 * @file Scores a provider's plan against a regression case. A query plan only passes if it also
 * survives the real pipeline: zod validation, the catalog-checked SQL builder and read-only execution.
 */

import { isAppError } from '../../lib/app-error.js';
import { buildSelectQuery } from '../../lib/sql/query-builder.js';
import { querySpecSchema, type QuerySpec } from '../../lib/validation/query-spec.schema.js';
import { runReadOnlyQuery } from '../../repository/query.repository.js';
import type { LlmProvider } from '../../types/llm.types.js';
import type { QueryPlan } from '../../types/query.types.js';
import type { FilterExpectation, PlanExpectation, RegressionCase } from './cases.js';

export type CaseResult = {
  id: string;
  passed: boolean;
  failures: string[];
  durationMs: number;
};

/** Case-insensitive comparison for categorical values. */
const sameValue = (a: unknown, b: unknown): boolean => String(a).toLowerCase() === String(b).toLowerCase();

/** True when the spec has a filter on the column (and value, if given) via eq or in. */
const hasFilter = (spec: QuerySpec, expected: FilterExpectation): boolean =>
  spec.filters.some((filter) => {
    if (filter.column !== expected.column) return false;
    if (expected.value === undefined) return true;
    if (filter.op === 'eq') return sameValue(filter.value, expected.value);
    if (filter.op === 'in') return filter.value.some((value) => sameValue(value, expected.value));
    return false;
  });

/** Lists every mismatch between a query spec and the expectation. */
const checkQuerySpec = (spec: QuerySpec, expectation: Extract<PlanExpectation, { kind: 'query' }>): string[] => [
  ...(spec.table === expectation.table ? [] : [`table: expected ${expectation.table}, got ${spec.table}`]),
  ...(expectation.join && spec.join !== expectation.join ? [`join: expected ${expectation.join}, got ${spec.join ?? 'none'}`] : []),
  ...(expectation.visualization && !expectation.visualization.includes(spec.visualization ?? 'table')
    ? [`visualization: expected ${expectation.visualization.join('|')}, got ${spec.visualization ?? 'none'}`]
    : []),
  ...(expectation.dimensionsInclude ?? [])
    .filter((dimension) => !spec.dimensions.includes(dimension))
    .map((dimension) => `missing dimension ${dimension}`),
  ...(expectation.metricFnsInclude ?? [])
    .filter((fn) => !spec.metrics.some((metric) => metric.fn === fn))
    .map((fn) => `missing metric fn ${fn}`),
  ...(expectation.filtersInclude ?? [])
    .filter((filter) => !hasFilter(spec, filter))
    .map((filter) => `missing filter ${filter.column}${filter.value === undefined ? '' : `=${filter.value}`}`),
];

/** Validates, compiles and executes the spec; returns failures (empty = executable). */
const checkExecutable = (rawSpec: unknown): { spec?: QuerySpec; failures: string[] } => {
  const parsed = querySpecSchema.safeParse(rawSpec);
  if (!parsed.success) return { failures: [`invalid spec: ${parsed.error.issues[0]?.message ?? 'unknown'}`] };
  try {
    const { sql, params } = buildSelectQuery(parsed.data);
    runReadOnlyQuery(sql, params);
    return { spec: parsed.data, failures: [] };
  } catch (error) {
    const reason = isAppError(error) ? (error.details?.[0]?.message ?? error.message) : String(error);
    return { failures: [`not executable: ${reason}`] };
  }
};

/** Compares a plan with the expected outcome. */
export const evaluatePlan = (plan: QueryPlan, expectation: PlanExpectation): string[] => {
  if (plan.kind !== expectation.kind) return [`kind: expected ${expectation.kind}, got ${plan.kind}`];
  if (plan.kind !== 'query' || expectation.kind !== 'query') return [];
  const { spec, failures } = checkExecutable(plan.spec);
  return spec ? checkQuerySpec(spec, expectation) : failures;
};

/** Runs one case against a provider; provider errors count as failures, never crashes. */
export const runCase = async (provider: LlmProvider, testCase: RegressionCase): Promise<CaseResult> => {
  const startedAt = performance.now();
  let failures: string[];
  try {
    failures = evaluatePlan(await provider.planQuery(testCase.question), testCase.expect);
  } catch (error) {
    // A provider may also reject invalid output itself (e.g. INVALID_QUERY_SPEC); that is a failure for query cases.
    const isRejection = isAppError(error) && testCase.expect.kind === 'unsupported';
    failures = isRejection ? [] : [`provider error: ${error instanceof Error ? error.message : String(error)}`];
  }
  return { id: testCase.id, passed: failures.length === 0, failures, durationMs: Math.round(performance.now() - startedAt) };
};

/** Cases that apply to the given provider (the mock only gets cases it is designed for). */
export const casesFor = (provider: LlmProvider, cases: readonly RegressionCase[]): RegressionCase[] =>
  provider.name === 'MOCK' ? cases.filter((testCase) => testCase.mock) : [...cases];
