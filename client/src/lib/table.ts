/**
 * @file Table/chart data helpers composed from the array helpers.
 */

import type { CellValue, ResultColumn, ResultRow } from '../types/api.types';
import { filterArray, findByKey, mapArray } from './array';

/** Cell text safe for TSV (no tabs/newlines). */
const toTsvCell = (value: CellValue | undefined): string =>
  value === null || value === undefined ? '' : String(value).replace(/[\t\n\r]+/g, ' ');

/** Rows as tab-separated text with a header line (pastes cleanly into Excel/Sheets). */
export const rowsToTsv = (columns: readonly ResultColumn[], rows: readonly ResultRow[]): string =>
  [
    mapArray(columns, (column) => column.label).join('\t'),
    ...mapArray(rows, (row) => mapArray(columns, (column) => toTsvCell(row[column.key])).join('\t')),
  ].join('\n');

/** Looks up a column by its key. */
export const findColumn = (columns: readonly ResultColumn[], key: string | undefined): ResultColumn | undefined =>
  key ? findByKey(columns, 'key', key) : undefined;

/**
 * Measures that can share ONE y-axis: those with the same format as the first measure.
 * (Dual-axis charts mislead; other measures stay available in the data table.)
 */
export const getChartSeries = (columns: readonly ResultColumn[], yKeys: readonly string[] = []): ResultColumn[] => {
  const measures = filterArray(
    mapArray(yKeys, (key) => findColumn(columns, key)),
    (column): column is ResultColumn => column !== undefined,
  ) as ResultColumn[];
  const first = measures[0];
  return first ? filterArray(measures, (column) => column.format === first.format) : [];
};
