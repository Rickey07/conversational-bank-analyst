/**
 * @file Orchestrates a question end to end: plan → validate spec → build SQL → run read-only → shape the result.
 */

import { env } from '../config/env.js';
import { invalidQuerySpecError, unsupportedQuestionError } from '../lib/app-error.js';
import { buildAnswerText } from '../lib/answer-builder.js';
import { buildSelectQuery } from '../lib/sql/query-builder.js';
import { querySpecSchema } from '../lib/validation/query-spec.schema.js';
import { toErrorDetails } from '../lib/validation/zod-issues.js';
import { resolveVisualization } from '../lib/visualization.js';
import { runReadOnlyQuery } from '../repository/query.repository.js';
import type { QueryRequest } from '../lib/validation/query-request.schema.js';
import type { QueryResult } from '../types/query.types.js';
import { planQuestion } from './planner.service.js';

/** Validates any spec (predefined or AI-generated) through the same zod schema. */
const parseSpec = (spec: unknown) => {
  const result = querySpecSchema.safeParse(spec);
  if (!result.success) throw invalidQuerySpecError('Invalid query spec', toErrorDetails(result.error));
  return result.data;
};

/** Answers a natural-language question with data, a summary and a visualization config. */
export const answerQuestion = async ({ question, encryptedQuestionKey }: QueryRequest): Promise<QueryResult> => {
  const { plan, source } = await planQuestion(question, encryptedQuestionKey);
  const baseMeta = { source, provider: env.CURRENT_MODEL };

  if (plan.kind === 'unsupported') throw unsupportedQuestionError(plan.reason);

  if (plan.kind === 'text') {
    return {
      question,
      title: plan.title,
      answer: plan.answer,
      visualization: { type: 'text', title: plan.title },
      columns: [],
      rows: [],
      meta: { ...baseMeta, rowCount: 0, durationMs: 0 },
    };
  }

  const spec = parseSpec(plan.spec);
  const { sql, params, columns } = buildSelectQuery(spec);
  const { rows, durationMs } = runReadOnlyQuery(sql, params);
  const visualization = resolveVisualization(spec.visualization, columns, rows.length, plan.title);

  return {
    question,
    title: plan.title,
    answer: buildAnswerText({ visualization, columns, rows }),
    visualization,
    columns,
    rows,
    meta: {
      ...baseMeta,
      table: spec.table,
      rowCount: rows.length,
      durationMs,
      ...(env.isProduction ? {} : { sql }),
    },
  };
};
