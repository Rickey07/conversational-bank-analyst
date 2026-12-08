/**
 * @file User-facing API messages, kept in one place.
 */

export const MESSAGES = {
  validationFailed: 'The request is invalid. Please check the highlighted fields.',
  invalidJson: 'The request body is not valid JSON.',
  payloadTooLarge: 'The request body is too large.',
  invalidQuestionKey: 'This suggested question could not be verified. Please try again.',
  unsupportedQuestion:
    "I couldn't match that to the banking data I have. Try asking about transactions, customers, branches or onboarding applications.",
  invalidQuerySpec: "I couldn't build a safe query for that question. Try rephrasing it.",
  llmProviderError: 'The AI provider is unavailable right now. Please try again shortly.',
  llmTimeout: 'The AI provider took too long to respond. Please try again.',
  databaseUnavailable: 'The database is not available. Run `npm run seed` and restart the server.',
  databaseError: 'Something went wrong while reading the data.',
  readOnlyViolation: 'Only read-only SELECT queries are allowed.',
  notFound: 'The requested resource was not found.',
  rateLimited: 'Too many requests. Please wait a moment and try again.',
  internalError: 'Something went wrong on our side. Please try again.',
  noRows: 'No records matched your question.',
} as const;
