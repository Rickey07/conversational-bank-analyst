/**
 * @file Predefined questions shown in the sidebar. `key` maps to server/src/data/predefined-queries.ts;
 * it is encrypted before being sent to the API.
 */

import type { PredefinedQuestion, QuestionCategory } from '../types/ui.types';

export const QUESTION_CATEGORIES: readonly QuestionCategory[] = [
  { id: 'about', label: 'Getting started' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'applications', label: 'Onboarding applications' },
  { id: 'customers', label: 'Customers' },
];

export const PREDEFINED_QUESTIONS: readonly PredefinedQuestion[] = [
  { key: 'about_app', question: 'What is this application about?', category: 'about', visualization: 'text' },
  { key: 'available_data', question: 'What data can I ask about?', category: 'about', visualization: 'text' },
  { key: 'total_transaction_volume', question: 'What is the total transaction volume?', category: 'transactions', visualization: 'kpi' },
  { key: 'monthly_transaction_trend', question: 'Show the monthly transaction volume trend', category: 'transactions', visualization: 'line' },
  { key: 'volume_by_channel', question: 'Transaction volume by channel', category: 'transactions', visualization: 'bar' },
  { key: 'top_branches_by_credit', question: 'Which branches have the highest credit volume?', category: 'transactions', visualization: 'bar' },
  { key: 'largest_transactions', question: 'Show the 10 largest transactions', category: 'transactions', visualization: 'table' },
  { key: 'applications_by_status', question: 'How many applications are in each status?', category: 'applications', visualization: 'bar' },
  { key: 'monthly_applications_trend', question: 'Monthly onboarding applications trend', category: 'applications', visualization: 'line' },
  { key: 'risk_by_product', question: 'Average risk score by product', category: 'applications', visualization: 'bar' },
  { key: 'customer_overview', question: 'How many customers do we have?', category: 'customers', visualization: 'kpi' },
  { key: 'customers_by_segment', question: 'Customers by segment', category: 'customers', visualization: 'bar' },
  { key: 'pending_kyc_customers', question: 'Which customers have pending KYC?', category: 'customers', visualization: 'table' },
];
