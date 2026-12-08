/**
 * @file Chart layout helpers.
 */

import type { ResultRow } from '../types/api.types';
import { someInArray } from './array';

const MAX_VERTICAL_BAR_CATEGORIES = 6;
const MAX_VERTICAL_LABEL_LENGTH = 12;
const HORIZONTAL_BAR_ROW_HEIGHT = 36;

/** Long or many category labels read better as horizontal bars. */
export const shouldUseHorizontalBars = (rows: readonly ResultRow[], xKey: string): boolean =>
  rows.length > MAX_VERTICAL_BAR_CATEGORIES ||
  someInArray(rows, (row) => String(row[xKey] ?? '').length > MAX_VERTICAL_LABEL_LENGTH);

/** Chart height that gives every horizontal bar room for its label. */
export const horizontalChartHeight = (rowCount: number, minHeight: number): number =>
  Math.max(minHeight, rowCount * HORIZONTAL_BAR_ROW_HEIGHT);
