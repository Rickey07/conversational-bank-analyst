/**
 * @file Mocked AI answers: questionKey → query plan. Keys MUST match client/src/data/predefined-questions.ts.
 * These plans still go through full QuerySpec validation and the SQL builder, exactly like LLM output.
 */

import type { QueryPlan } from '../types/query.types.js';
import { APP_INFO } from './app-info.js';

export const PREDEFINED_QUESTION_KEYS = [
  'about_app',
  'available_data',
  'total_transaction_volume',
  'monthly_transaction_trend',
  'volume_by_channel',
  'top_branches_by_credit',
  'applications_by_status',
  'monthly_applications_trend',
  'risk_by_product',
  'largest_transactions',
  'pending_kyc_customers',
  'customers_by_segment',
  'customer_overview',
] as const;

export type PredefinedQuestionKey = (typeof PREDEFINED_QUESTION_KEYS)[number];

const successfulOnly = { column: 'status', op: 'eq', value: 'SUCCESS' } as const;

export const PREDEFINED_QUERIES: Record<PredefinedQuestionKey, QueryPlan> = {
  about_app: { kind: 'text', title: 'About this application', answer: APP_INFO.about },
  available_data: { kind: 'text', title: 'Available data', answer: APP_INFO.availableData },
  total_transaction_volume: {
    kind: 'query',
    title: 'Total transaction volume',
    spec: {
      table: 'transactions',
      metrics: [
        { fn: 'sum', column: 'amount', alias: 'total_volume' },
        { fn: 'count', column: '*', alias: 'transaction_count' },
        { fn: 'avg', column: 'amount', alias: 'average_ticket' },
      ],
      filters: [successfulOnly],
      visualization: 'kpi',
    },
  },
  monthly_transaction_trend: {
    kind: 'query',
    title: 'Monthly transaction volume',
    spec: {
      table: 'transactions',
      metrics: [{ fn: 'sum', column: 'amount', alias: 'total_volume' }],
      dimensions: ['txn_month'],
      filters: [successfulOnly],
      orderBy: [{ column: 'txn_month', direction: 'asc' }],
      limit: 24,
      visualization: 'line',
    },
  },
  volume_by_channel: {
    kind: 'query',
    title: 'Transaction volume by channel',
    spec: {
      table: 'transactions',
      metrics: [
        { fn: 'sum', column: 'amount', alias: 'total_volume' },
        { fn: 'count', column: '*', alias: 'transaction_count' },
      ],
      dimensions: ['channel'],
      filters: [successfulOnly],
      orderBy: [{ column: 'total_volume', direction: 'desc' }],
      visualization: 'bar',
    },
  },
  top_branches_by_credit: {
    kind: 'query',
    title: 'Top branches by credit volume',
    spec: {
      table: 'transactions',
      join: 'branches',
      metrics: [{ fn: 'sum', column: 'amount', alias: 'credit_volume' }],
      dimensions: ['branches.name'],
      filters: [successfulOnly, { column: 'txn_type', op: 'eq', value: 'CREDIT' }],
      orderBy: [{ column: 'credit_volume', direction: 'desc' }],
      limit: 10,
      visualization: 'bar',
    },
  },
  applications_by_status: {
    kind: 'query',
    title: 'Onboarding applications by status',
    spec: {
      table: 'applications',
      metrics: [{ fn: 'count', column: '*', alias: 'applications' }],
      dimensions: ['status'],
      orderBy: [{ column: 'applications', direction: 'desc' }],
      visualization: 'bar',
    },
  },
  monthly_applications_trend: {
    kind: 'query',
    title: 'Monthly onboarding applications',
    spec: {
      table: 'applications',
      metrics: [{ fn: 'count', column: '*', alias: 'applications' }],
      dimensions: ['submitted_month'],
      orderBy: [{ column: 'submitted_month', direction: 'asc' }],
      limit: 24,
      visualization: 'line',
    },
  },
  risk_by_product: {
    kind: 'query',
    title: 'Average risk score by product',
    spec: {
      table: 'applications',
      metrics: [{ fn: 'avg', column: 'risk_score', alias: 'average_risk_score' }],
      dimensions: ['product'],
      orderBy: [{ column: 'average_risk_score', direction: 'desc' }],
      visualization: 'bar',
    },
  },
  largest_transactions: {
    kind: 'query',
    title: '10 largest transactions',
    spec: {
      table: 'transactions',
      join: 'customers',
      metrics: [
        { fn: 'none', column: 'id' },
        { fn: 'none', column: 'txn_date' },
        { fn: 'none', column: 'customers.full_name' },
        { fn: 'none', column: 'channel' },
        { fn: 'none', column: 'txn_type' },
        { fn: 'none', column: 'amount' },
      ],
      filters: [successfulOnly],
      orderBy: [{ column: 'amount', direction: 'desc' }],
      limit: 10,
      visualization: 'table',
    },
  },
  pending_kyc_customers: {
    kind: 'query',
    title: 'Customers with pending KYC',
    spec: {
      table: 'customers',
      join: 'branches',
      metrics: [
        { fn: 'none', column: 'id' },
        { fn: 'none', column: 'full_name' },
        { fn: 'none', column: 'segment' },
        { fn: 'none', column: 'branches.name' },
        { fn: 'none', column: 'joined_on' },
      ],
      filters: [{ column: 'kyc_status', op: 'eq', value: 'Pending' }],
      orderBy: [{ column: 'joined_on', direction: 'desc' }],
      visualization: 'table',
    },
  },
  customers_by_segment: {
    kind: 'query',
    title: 'Customers by segment',
    spec: {
      table: 'customers',
      metrics: [{ fn: 'count', column: '*', alias: 'customers' }],
      dimensions: ['segment'],
      orderBy: [{ column: 'customers', direction: 'desc' }],
      visualization: 'bar',
    },
  },
  customer_overview: {
    kind: 'query',
    title: 'Customer overview',
    spec: {
      table: 'customers',
      metrics: [
        { fn: 'count', column: '*', alias: 'total_customers' },
        { fn: 'avg', column: 'age', alias: 'average_age' },
      ],
      visualization: 'kpi',
    },
  },
};
