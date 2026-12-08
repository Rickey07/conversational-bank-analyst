/**
 * @file All user-facing copy for the UI, kept out of components.
 */

export const UI_TEXT = {
  appName: 'Conversational Bank Analyst',
  tagline: 'Ask business questions about branches, customers, transactions and onboarding, in plain English.',
  newChat: 'New chat',
  suggestionsTitle: 'Suggested questions',
  emptyState: {
    title: 'What would you like to know?',
    body: 'Pick a suggested question or type your own. Answers come back as text, KPIs, tables or charts that you can copy.',
  },
  input: {
    label: 'Your question',
    placeholder: 'e.g. Which branch has the highest credit volume?',
    submit: 'Ask',
    tooShort: 'Please type a slightly longer question.',
    hint: 'Press Enter to send · Shift + Enter for a new line',
  },
  pending: 'Analysing your question…',
  loadingView: 'Loading chart…',
  retry: 'Try again',
  showData: 'Show data',
  hideData: 'Hide data',
  showQuery: 'Show generated query',
  rows: (count: number) => `${count} row${count === 1 ? '' : 's'}`,
  duration: (ms: number) => `${ms} ms`,
  source: { predefined: 'Suggested question', llm: 'AI planned' },
  errors: {
    title: "Couldn't answer that",
    network: 'Unable to reach the server. Check that it is running and try again.',
    timeout: 'The request took too long. Please try again.',
    invalidResponse: 'The server sent an unexpected response.',
    encryption: 'Could not prepare this suggested question. Check VITE_QUESTION_KEY_SECRET.',
    copyFailed: 'Copy failed',
    route: 'Something went wrong while rendering this page.',
    backHome: 'Back to home',
  },
} as const;
