/**
 * @file Runs the prompt regression cases that the mock supports, on every `npm test`.
 * Real providers are evaluated on demand with `npm run eval:prompts` (needs API keys).
 */

import { describe, expect, it } from 'vitest';
import { REGRESSION_CASES } from '../src/prompts/regression/cases.js';
import { casesFor, evaluatePlan, runCase } from '../src/prompts/regression/evaluate.js';
import { createMockProvider } from '../src/services/llm/providers/mock.provider.js';

const provider = createMockProvider();

describe('prompt regression suite (mock provider)', () => {
  it.each(casesFor(provider, REGRESSION_CASES).map((testCase) => [testCase.id, testCase] as const))(
    '%s',
    async (_id, testCase) => {
      const result = await runCase(provider, testCase);
      expect(result.failures).toEqual([]);
    },
  );
});

describe('evaluatePlan', () => {
  it('fails plans that do not match the expectation', () => {
    const failures = evaluatePlan(
      { kind: 'query', title: 'x', spec: { table: 'customers', metrics: [{ fn: 'count', column: '*' }], visualization: 'kpi' } },
      { kind: 'query', table: 'transactions', visualization: ['bar'] },
    );
    expect(failures).toEqual(expect.arrayContaining([expect.stringContaining('table'), expect.stringContaining('visualization')]));
  });

  it('fails plans that cannot be executed safely', () => {
    const failures = evaluatePlan(
      { kind: 'query', title: 'x', spec: { table: 'customers', metrics: [{ fn: 'none', column: 'password' }] } },
      { kind: 'query', table: 'customers' },
    );
    expect(failures[0]).toMatch(/not executable/);
  });
});
