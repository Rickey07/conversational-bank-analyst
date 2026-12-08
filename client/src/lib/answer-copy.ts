/**
 * @file Maps each copy action id (from data/answer-views.ts) to what it actually copies.
 */

import type { QueryResult } from '../types/api.types';
import type { CopyActionId } from '../types/ui.types';
import { copyChartImage, copyText } from './clipboard';
import { rowsToTsv } from './table';

type CopyContext = { result: QueryResult; viewElement: HTMLElement | null };

export const COPY_HANDLERS: Record<CopyActionId, (context: CopyContext) => Promise<void>> = {
  answer: ({ result }) => copyText(`${result.title}\n${result.answer}`),
  data: ({ result }) => copyText(rowsToTsv(result.columns, result.rows)),
  chart: ({ viewElement }) => copyChartImage(viewElement),
};
