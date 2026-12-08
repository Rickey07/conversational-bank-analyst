/**
 * @file Static text answers for meta questions about the application.
 */

export const APP_INFO = {
  name: 'Conversational Bank Analyst',
  about:
    'Conversational Bank Analyst lets you ask business questions about a sample Indian bank in plain English. ' +
    'Your question is turned into a validated, read-only query over four datasets (branches, customers, transactions and onboarding applications), ' +
    'and the answer comes back as text, a KPI card, a table or a chart that you can copy. All amounts are in INR. ' +
    'The AI never writes SQL directly: it proposes a structured query plan that the server validates against an allowlist before running it.',
  availableData:
    'You can ask about four datasets: ' +
    '1) Branches: 8 branches across North, South, East and West India. ' +
    '2) Customers: 150 customers with segment (Retail, Premium, SME), age and KYC status. ' +
    '3) Transactions: about 1,500 UPI, NEFT, IMPS, ATM, POS and branch transactions over the last 12 months. ' +
    '4) Onboarding applications: 300 applications for savings accounts, loans, cards and deposits with status and risk score. ' +
    'Try questions like "monthly transaction trend", "transaction volume by channel" or "applications by status".',
} as const;
