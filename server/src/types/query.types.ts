/**
 * @file Domain types for query planning and query results.
 */

import type { LlmProviderName } from '../data/llm.constants.js';
import type { VisualizationType } from '../data/query.constants.js';
import type { TableName, ValueFormat } from '../data/schema-catalog.js';
import type { QuerySpecInput } from '../lib/validation/query-spec.schema.js';

export type SqlValue = string | number | null;
export type ResultRow = Record<string, SqlValue>;

/** What the planner (predefined map, mock LLM or real LLM) decides to do with a question. */
export type QueryPlan =
  | { kind: 'query'; title: string; spec: QuerySpecInput }
  | { kind: 'text'; title: string; answer: string }
  | { kind: 'unsupported'; reason: string };

export type ColumnRole = 'dimension' | 'measure' | 'attribute';

export type ResultColumn = {
  key: string;
  label: string;
  format: ValueFormat;
  role: ColumnRole;
};

export type Visualization = {
  type: VisualizationType;
  title: string;
  xKey?: string;
  yKeys?: string[];
};

export type QueryResult = {
  question: string;
  title: string;
  answer: string;
  visualization: Visualization;
  columns: ResultColumn[];
  rows: ResultRow[];
  meta: {
    source: 'predefined' | 'llm';
    provider: LlmProviderName;
    table?: TableName;
    rowCount: number;
    durationMs: number;
    /** Only exposed outside production, to make the generated query transparent. */
    sql?: string;
  };
};
