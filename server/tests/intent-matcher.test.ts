/**
 * @file Unit tests for the mocked LLM's keyword intent matcher.
 */

import { describe, expect, it } from 'vitest';
import { MOCK_INTENTS } from '../src/data/mock-intents.js';
import { matchIntent } from '../src/lib/intent-matcher.js';

/** Returns the intent key matched for a question. */
const keyFor = (question: string) => matchIntent(question, MOCK_INTENTS)?.key;

describe('matchIntent', () => {
  it.each([
    ['Show me the monthly transaction trend', 'monthly_transaction_trend'],
    ['Which branch has the highest credit volume?', 'top_branches_by_credit'],
    ['Transaction volume by channel', 'volume_by_channel'],
    ['How many applications were approved or rejected?', 'applications_by_status'],
    ['Which customers have pending KYC?', 'pending_kyc_customers'],
    ['What is this application about?', 'about_app'],
  ])('maps "%s" → %s', (question, expected) => {
    expect(keyFor(question)).toBe(expected);
  });

  it('returns undefined for unrelated questions', () => {
    expect(keyFor('What is the weather in Paris?')).toBeUndefined();
  });
});
