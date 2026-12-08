/**
 * @file Verifies the repository refuses anything except a single read-only SELECT.
 */

import { describe, expect, it } from 'vitest';
import { runReadOnlyQuery } from '../src/repository/query.repository.js';

describe('runReadOnlyQuery', () => {
  it.each([
    'DELETE FROM customers',
    'UPDATE customers SET age = 1',
    'SELECT 1; DROP TABLE customers',
    'INSERT INTO branches VALUES (1)',
  ])('refuses: %s', (sql) => {
    expect(() => runReadOnlyQuery(sql, [])).toThrowError(/read-only/i);
  });

  it('runs a parameterised SELECT', () => {
    const { rows } = runReadOnlyQuery('SELECT COUNT(*) AS n FROM branches WHERE region = ?', ['West']);
    expect(rows[0]?.n).toBe(3);
  });
});
