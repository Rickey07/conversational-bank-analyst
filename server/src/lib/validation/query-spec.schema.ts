/**
 * @file Zod schema for the structured QuerySpec the AI produces (shape validation only; catalog checks happen in lib/sql).
 */

import { z } from 'zod';
import {
  AGGREGATE_FNS,
  COMPARISON_OPS,
  QUERY_LIMITS,
  SORT_DIRECTIONS,
  VISUALIZATION_TYPES,
} from '../../data/query.constants.js';
import { TABLE_NAMES } from '../../data/schema-catalog.js';

/** "column" or "table.column": shape only; existence is checked against the catalog later. */
const columnRef = z
  .string()
  .max(64)
  .regex(/^[a-z_][a-z0-9_]*(\.[a-z_][a-z0-9_]*)?$/i, 'Invalid column reference');

const alias = z
  .string()
  .max(40)
  .regex(/^[a-z_][a-z0-9_]*$/i, 'Invalid alias');

const scalar = z.union([
  z.string().max(QUERY_LIMITS.maxStringValueLength),
  z.number().finite(),
  z.boolean(),
]);

const filterSchema = z.discriminatedUnion('op', [
  z.object({ column: columnRef, op: z.enum(COMPARISON_OPS), value: scalar }).strict(),
  z
    .object({
      column: columnRef,
      op: z.literal('in'),
      value: z.array(scalar).min(1).max(QUERY_LIMITS.maxInValues),
    })
    .strict(),
  z.object({ column: columnRef, op: z.literal('between'), value: z.tuple([scalar, scalar]) }).strict(),
  z
    .object({
      column: columnRef,
      op: z.literal('like'),
      value: z.string().min(1).max(QUERY_LIMITS.maxStringValueLength),
    })
    .strict(),
]);

const metricSchema = z
  .object({
    fn: z.enum(AGGREGATE_FNS),
    column: z.union([columnRef, z.literal('*')]),
    alias: alias.optional(),
  })
  .strict();

const orderBySchema = z
  .object({
    column: z.string().max(64),
    direction: z.enum(SORT_DIRECTIONS).default('desc'),
  })
  .strict();

/** The structured query format the AI produces instead of SQL. */
export const querySpecSchema = z
  .object({
    table: z.enum(TABLE_NAMES),
    join: z.enum(TABLE_NAMES).optional(),
    metrics: z.array(metricSchema).min(1).max(QUERY_LIMITS.maxMetrics),
    dimensions: z.array(columnRef).max(QUERY_LIMITS.maxDimensions).default([]),
    filters: z.array(filterSchema).max(QUERY_LIMITS.maxFilters).default([]),
    orderBy: z.array(orderBySchema).max(QUERY_LIMITS.maxOrderBy).default([]),
    limit: z.number().int().min(1).max(QUERY_LIMITS.maxRowLimit).default(QUERY_LIMITS.defaultRowLimit),
    visualization: z.enum(VISUALIZATION_TYPES).optional(),
  })
  .strict();

export type QuerySpecInput = z.input<typeof querySpecSchema>;
export type QuerySpec = z.output<typeof querySpecSchema>;
export type QueryFilter = QuerySpec['filters'][number];
export type QueryMetric = QuerySpec['metrics'][number];
