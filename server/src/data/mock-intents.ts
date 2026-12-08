/**
 * @file Keyword rules for the mocked LLM. Each intent lists keyword groups; every group must have
 * at least one keyword present in the question. More groups = more specific; ties go to the earlier rule.
 */

import type { PredefinedQuestionKey } from './predefined-queries.js';

export type MockIntent = {
  key: PredefinedQuestionKey;
  match: readonly (readonly string[])[];
};

const TXN = ['transaction', 'txn', 'payment', 'spend'];
const APPLICATION = ['application', 'onboarding', 'applicant'];
const CUSTOMER = ['customer', 'client'];
const TREND = ['trend', 'monthly', 'per month', 'by month', 'over time', 'month on month'];

export const MOCK_INTENTS: readonly MockIntent[] = [
  { key: 'monthly_transaction_trend', match: [TXN.concat('volume'), TREND] },
  { key: 'monthly_applications_trend', match: [APPLICATION, TREND] },
  { key: 'top_branches_by_credit', match: [['branch'], ['credit', 'deposit', 'top', 'highest', 'best', 'volume', 'transaction']] },
  { key: 'volume_by_channel', match: [TXN.concat('volume'), ['channel', 'upi', 'neft', 'imps', 'mode']] },
  { key: 'largest_transactions', match: [TXN, ['largest', 'biggest', 'highest', 'top', 'large']] },
  { key: 'risk_by_product', match: [['risk']] },
  { key: 'applications_by_status', match: [APPLICATION, ['status', 'approved', 'rejected', 'pipeline', 'how many', 'count']] },
  { key: 'pending_kyc_customers', match: [['kyc']] },
  { key: 'customers_by_segment', match: [CUSTOMER, ['segment', 'category', 'type', 'premium', 'retail', 'sme']] },
  { key: 'customer_overview', match: [CUSTOMER, ['how many', 'total', 'count', 'number of', 'overview', 'average age']] },
  { key: 'total_transaction_volume', match: [TXN, ['total', 'volume', 'sum', 'overall', 'how much']] },
  { key: 'about_app', match: [['this app', 'this application', 'this tool', 'about you', 'what can you do', 'who are you', 'help']] },
  { key: 'available_data', match: [['data', 'dataset', 'table'], ['what', 'which', 'available', 'can i ask']] },
];
