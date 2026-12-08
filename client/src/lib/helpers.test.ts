/**
 * @file Unit tests for client helpers (array, table, response parsing, chat derivations).
 */

import { describe, expect, it } from 'vitest';
import type { ResultColumn } from '../types/api.types';
import type { ChatMessage } from '../types/chat.types';
import { findElementFromArray, isEmptyArray, lastElement, mapArray } from './array';
import { selectIsAsking, toAskInput } from './chat';
import { parseApiResponse } from './response';
import { getChartSeries, rowsToTsv } from './table';

const columns: ResultColumn[] = [
  { key: 'channel', label: 'Channel', format: 'text', role: 'dimension' },
  { key: 'total', label: 'Total', format: 'currency', role: 'measure' },
  { key: 'count', label: 'Count', format: 'number', role: 'measure' },
];

describe('array helpers', () => {
  it('find, map and inspect arrays', () => {
    expect(findElementFromArray([1, 2, 3], (n) => n > 1)).toBe(2);
    expect(mapArray([1, 2], (n, i) => n + i)).toEqual([1, 3]);
    expect(isEmptyArray([])).toBe(true);
    expect(lastElement(['a', 'b'])).toBe('b');
  });
});

describe('rowsToTsv', () => {
  it('produces a header and sanitised cells', () => {
    const tsv = rowsToTsv(columns, [{ channel: 'UPI\tX', total: 10, count: null }]);
    expect(tsv).toBe('Channel\tTotal\tCount\nUPI X\t10\t');
  });
});

describe('getChartSeries', () => {
  it('keeps only measures sharing the first measure format (single y-axis)', () => {
    expect(getChartSeries(columns, ['total', 'count']).map((c) => c.key)).toEqual(['total']);
  });
});

describe('parseApiResponse', () => {
  it('accepts a valid envelope', () => {
    expect(parseApiResponse({ success: true, data: { a: 1 }, code: 200 }, 200).success).toBe(true);
  });

  it('turns malformed JSON into a client failure', () => {
    const response = parseApiResponse({ unexpected: true }, 502);
    expect(response).toMatchObject({ success: false, code: 502, data: { errorCode: 'CLIENT_INVALID_RESPONSE' } });
  });
});

describe('chat derivations', () => {
  it('derives "is asking" from pending messages', () => {
    const messages: ChatMessage[] = [{ id: '1', role: 'assistant', status: 'pending', request: { question: 'q?' } }];
    expect(selectIsAsking(messages)).toBe(true);
    expect(selectIsAsking([])).toBe(false);
  });

  it('validates and normalises typed questions', () => {
    expect(toAskInput('  monthly    trend  ')).toEqual({ question: 'monthly trend' });
    expect(toAskInput(' a ')).toBeUndefined();
  });
});
