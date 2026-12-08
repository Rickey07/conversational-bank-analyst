/**
 * @file Schema catalog for the query builder and LLM prompt.
 */

/**
 * Allowlist of everything a query spec may reference.
 * Table/column names that are not in this catalog can never reach SQL.
 */
export const TABLE_NAMES = ['branches', 'customers', 'transactions', 'applications'] as const;
export type TableName = (typeof TABLE_NAMES)[number];

export type ColumnType = 'text' | 'number' | 'date';
export type ValueFormat = 'text' | 'number' | 'currency' | 'date' | 'month';

export type ColumnDef = {
  label: string;
  type: ColumnType;
  format: ValueFormat;
  description?: string;
  /** Allowed values for categorical columns (also given to the LLM). */
  values?: readonly string[];
  /** Virtual column: SQL built from a trusted template, never from user input. */
  expression?: (qualifiedTable: string) => string;
};

export type JoinDef = { localKey: string; foreignKey: string };

export type TableDef = {
  label: string;
  description: string;
  columns: Record<string, ColumnDef>;
  joins: Partial<Record<TableName, JoinDef>>;
};

const monthOf = (column: string) => (table: string) => `strftime('%Y-%m', ${table}."${column}")`;

export const SCHEMA_CATALOG: Record<TableName, TableDef> = {
  branches: {
    label: 'Branches',
    description: 'Bank branches with their location and region.',
    columns: {
      id: { label: 'Branch ID', type: 'text', format: 'text' },
      name: { label: 'Branch', type: 'text', format: 'text' },
      city: { label: 'City', type: 'text', format: 'text' },
      state: { label: 'State', type: 'text', format: 'text' },
      region: { label: 'Region', type: 'text', format: 'text', values: ['North', 'South', 'East', 'West'] },
      opened_on: { label: 'Opened On', type: 'date', format: 'date' },
    },
    joins: {},
  },
  customers: {
    label: 'Customers',
    description: 'Bank customers, their segment, KYC status and home branch.',
    columns: {
      id: { label: 'Customer ID', type: 'text', format: 'text' },
      full_name: { label: 'Customer', type: 'text', format: 'text' },
      age: { label: 'Age', type: 'number', format: 'number' },
      city: { label: 'City', type: 'text', format: 'text' },
      segment: { label: 'Segment', type: 'text', format: 'text', values: ['Retail', 'Premium', 'SME'] },
      kyc_status: {
        label: 'KYC Status',
        type: 'text',
        format: 'text',
        values: ['Verified', 'Pending', 'Rejected'],
      },
      branch_id: { label: 'Branch ID', type: 'text', format: 'text' },
      joined_on: { label: 'Joined On', type: 'date', format: 'date' },
    },
    joins: { branches: { localKey: 'branch_id', foreignKey: 'id' } },
  },
  transactions: {
    label: 'Transactions',
    description: 'Account transactions (INR) over the last 12 months.',
    columns: {
      id: { label: 'Transaction ID', type: 'text', format: 'text' },
      customer_id: { label: 'Customer ID', type: 'text', format: 'text' },
      branch_id: { label: 'Branch ID', type: 'text', format: 'text' },
      txn_date: { label: 'Date', type: 'date', format: 'date', description: 'YYYY-MM-DD' },
      txn_month: {
        label: 'Month',
        type: 'text',
        format: 'month',
        description: 'YYYY-MM, derived from txn_date',
        expression: monthOf('txn_date'),
      },
      txn_type: { label: 'Type', type: 'text', format: 'text', values: ['CREDIT', 'DEBIT'] },
      channel: {
        label: 'Channel',
        type: 'text',
        format: 'text',
        values: ['UPI', 'NEFT', 'IMPS', 'ATM', 'POS', 'BRANCH'],
      },
      amount: { label: 'Amount', type: 'number', format: 'currency', description: 'INR' },
      status: { label: 'Status', type: 'text', format: 'text', values: ['SUCCESS', 'FAILED', 'PENDING'] },
    },
    joins: {
      branches: { localKey: 'branch_id', foreignKey: 'id' },
      customers: { localKey: 'customer_id', foreignKey: 'id' },
    },
  },
  applications: {
    label: 'Onboarding Applications',
    description: 'Product onboarding applications with status and risk score.',
    columns: {
      id: { label: 'Application ID', type: 'text', format: 'text' },
      customer_id: { label: 'Customer ID', type: 'text', format: 'text' },
      branch_id: { label: 'Branch ID', type: 'text', format: 'text' },
      product: {
        label: 'Product',
        type: 'text',
        format: 'text',
        values: ['Savings Account', 'Personal Loan', 'Home Loan', 'Credit Card', 'Fixed Deposit'],
      },
      requested_amount: { label: 'Requested Amount', type: 'number', format: 'currency', description: 'INR' },
      status: {
        label: 'Status',
        type: 'text',
        format: 'text',
        values: ['SUBMITTED', 'IN_REVIEW', 'APPROVED', 'REJECTED'],
      },
      risk_score: { label: 'Risk Score', type: 'number', format: 'number', description: '0 (low) to 100 (high)' },
      channel: { label: 'Channel', type: 'text', format: 'text', values: ['Online', 'Branch', 'Mobile'] },
      submitted_on: { label: 'Submitted On', type: 'date', format: 'date' },
      submitted_month: {
        label: 'Month',
        type: 'text',
        format: 'month',
        description: 'YYYY-MM, derived from submitted_on',
        expression: monthOf('submitted_on'),
      },
      decided_on: { label: 'Decided On', type: 'date', format: 'date' },
    },
    joins: {
      branches: { localKey: 'branch_id', foreignKey: 'id' },
      customers: { localKey: 'customer_id', foreignKey: 'id' },
    },
  },
};
