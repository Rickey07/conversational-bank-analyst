/**
 * @file Value formatting for the Indian locale (INR currency, lakh/crore grouping).
 */

import type { CellValue, ValueFormat } from '../types/api.types';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
const number = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });
const compactCurrency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  notation: 'compact',
  maximumFractionDigits: 1,
});
const compactNumber = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 });

/** Full-precision display value for tables, KPIs and tooltips. */
export const formatValue = (value: CellValue | undefined, format: ValueFormat): string => {
  if (value === null || value === undefined) return '—';
  if (typeof value !== 'number') return format === 'month' ? formatMonth(value) : value;
  return format === 'currency' ? currency.format(value) : number.format(value);
};

/** Short value for chart axes (e.g. ₹1.2Cr). */
export const formatCompactValue = (value: CellValue | undefined, format: ValueFormat): string => {
  if (typeof value !== 'number') return formatValue(value, format);
  return format === 'currency' ? compactCurrency.format(value) : compactNumber.format(value);
};

/** True for formats that should be right-aligned in tables. */
export const isNumericFormat = (format: ValueFormat): boolean => format === 'number' || format === 'currency';

const monthFormatter = new Intl.DateTimeFormat('en-IN', { month: 'short', year: '2-digit', timeZone: 'UTC' });

/** "2026-03" → "Mar 26" (other strings are returned unchanged). */
export const formatMonth = (value: string): string =>
  /^\d{4}-\d{2}$/.test(value) ? monthFormatter.format(new Date(`${value}-01T00:00:00Z`)) : value;
