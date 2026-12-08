/**
 * @file Value formatting (INR currency, Indian number grouping) for generated answer text.
 */

import type { ValueFormat } from '../data/schema-catalog.js';
import type { SqlValue } from '../types/query.types.js';

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});
const numberFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

/** Formats a raw SQL value according to its column format. */
export const formatValue = (value: SqlValue | undefined, format: ValueFormat): string => {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'number') {
    return format === 'currency' ? inrFormatter.format(value) : numberFormatter.format(value);
  }
  return value;
};
