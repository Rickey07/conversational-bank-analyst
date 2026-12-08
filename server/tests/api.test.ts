/**
 * @file API integration tests (supertest) against a freshly seeded, read-only test database.
 */

import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { encryptText } from '../src/lib/crypto.js';
import { TEST_SECRET } from './test-env.js';

const app = createApp();

/** POSTs a body to the query endpoint. */
const ask = (body: unknown) => request(app).post('/api/v1/query').send(body as object);

describe('GET /api/v1/health', () => {
  it('reports a healthy service in the shared envelope', async () => {
    const response = await request(app).get('/api/v1/health');
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ success: true, code: 200, data: { status: 'ok', database: 'up' } });
    expect(response.headers['x-request-id']).toBeTruthy();
  });
});

describe('POST /api/v1/query', () => {
  it('answers a free-text question through the mock LLM with a chart', async () => {
    const response = await ask({ question: 'Show the monthly transaction trend' });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.visualization).toMatchObject({ type: 'line', xKey: 'txn_month' });
    expect(response.body.data.rows.length).toBe(12);
  });

  it('answers a predefined question from its encrypted key', async () => {
    const response = await ask({
      question: 'What is the total transaction volume?',
      encryptedQuestionKey: encryptText('total_transaction_volume', TEST_SECRET),
    });
    expect(response.status).toBe(200);
    expect(response.body.data.visualization.type).toBe('kpi');
    expect(response.body.data.rows).toHaveLength(1);
    expect(response.body.data.meta.source).toBe('predefined');
  });

  it('rejects an encrypted key for an unknown question', async () => {
    const response = await ask({ question: 'Anything', encryptedQuestionKey: encryptText('drop_tables', TEST_SECRET) });
    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ success: false, code: 400, data: { errorCode: 'INVALID_QUESTION_KEY' } });
  });

  it('returns 422 for questions outside the data domain', async () => {
    const response = await ask({ question: 'What is the weather in Paris?' });
    expect(response.status).toBe(422);
    expect(response.body.data.errorCode).toBe('UNSUPPORTED_QUESTION');
  });

  it('validates the request body', async () => {
    const response = await ask({ question: '  ', extra: true });
    expect(response.status).toBe(400);
    expect(response.body.data.errorCode).toBe('VALIDATION_ERROR');
  });

  it('handles malformed JSON gracefully', async () => {
    const response = await request(app).post('/api/v1/query').set('Content-Type', 'application/json').send('{oops');
    expect(response.status).toBe(400);
    expect(response.body.data.errorCode).toBe('INVALID_JSON');
  });
});

describe('unknown routes', () => {
  it('returns 404 in the shared envelope', async () => {
    const response = await request(app).get('/api/v1/nope');
    expect(response.body).toEqual(expect.objectContaining({ success: false, code: 404 }));
  });
});
