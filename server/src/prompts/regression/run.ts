/**
 * @file CLI: runs the prompt regression suite against the provider in CURRENT_MODEL and writes a report.
 *
 * Usage:   npm run eval:prompts                       (uses .env, e.g. CURRENT_MODEL=CLAUDE)
 * Options: PROMPT_EVAL_MIN_PASS_RATE=0.9  minimum pass rate (default 1.0) before exiting non-zero
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../../config/env.js';
import { closeDatabase } from '../../repository/database.js';
import { getLlmProvider } from '../../services/llm/provider.registry.js';
import { QUERY_PLANNER_PROMPT } from '../query-planner.prompt.js';
import { REGRESSION_CASES } from './cases.js';
import { casesFor, runCase, type CaseResult } from './evaluate.js';

const REPORTS_DIR = resolve(dirname(fileURLToPath(import.meta.url)), 'reports');
const minPassRate = Number(process.env.PROMPT_EVAL_MIN_PASS_RATE ?? '1');

/** Runs cases one at a time (keeps provider rate limits happy and output readable). */
const runSequentially = async (): Promise<CaseResult[]> => {
  const provider = getLlmProvider();
  const results: CaseResult[] = [];
  for (const testCase of casesFor(provider, REGRESSION_CASES)) {
    results.push(await runCase(provider, testCase));
  }
  return results;
};

/** Saves a JSON report per provider so prompt/model changes can be compared over time. */
const writeReport = (results: CaseResult[], passRate: number) => {
  const provider = getLlmProvider();
  mkdirSync(REPORTS_DIR, { recursive: true });
  const file = resolve(REPORTS_DIR, `${provider.name.toLowerCase()}.latest.json`);
  const report = {
    prompt: { id: QUERY_PLANNER_PROMPT.id, version: QUERY_PLANNER_PROMPT.version },
    provider: provider.name,
    model: provider.model,
    ranAt: new Date().toISOString(),
    passRate,
    results,
  };
  writeFileSync(file, `${JSON.stringify(report, null, 2)}\n`);
  return file;
};

const main = async () => {
  const results = await runSequentially();
  const passed = results.filter((result) => result.passed).length;
  const passRate = results.length === 0 ? 0 : passed / results.length;

  console.log(`\nPrompt ${QUERY_PLANNER_PROMPT.id}@${QUERY_PLANNER_PROMPT.version} · provider ${env.CURRENT_MODEL}\n`);
  console.table(
    results.map(({ id, passed: ok, durationMs, failures }) => ({ case: id, result: ok ? 'PASS' : 'FAIL', ms: durationMs, why: failures.join('; ') })),
  );
  console.log(`\n${passed}/${results.length} passed (${Math.round(passRate * 100)}%), threshold ${Math.round(minPassRate * 100)}%`);
  console.log(`Report: ${writeReport(results, passRate)}\n`);

  closeDatabase();
  if (passRate < minPassRate) process.exitCode = 1;
};

void main();
