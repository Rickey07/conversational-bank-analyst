/**
 * @file KPI view: one card per measure from the single result row.
 */

import { mapArray } from '../../../lib/array';
import { formatValue } from '../../../lib/format';
import type { AnswerViewProps } from '../../../types/ui.types';
import { KpiCard } from './KpiCard';

/** Grid of KPI cards. */
export const KpiView = ({ result }: AnswerViewProps) => {
  const row = result.rows[0] ?? {};
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {mapArray(result.columns, (column) => (
        <KpiCard key={column.key} label={column.label} value={formatValue(row[column.key], column.format)} />
      ))}
    </div>
  );
};
