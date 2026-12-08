/**
 * @file Result table with formatted cells, sticky header and numeric right-alignment.
 */

import { mapArray } from '../../../lib/array';
import { formatValue, isNumericFormat } from '../../../lib/format';
import type { ResultColumn } from '../../../types/api.types';
import type { AnswerViewProps } from '../../../types/ui.types';

/** Alignment class for a column. */
const alignClass = (column: ResultColumn) => (isNumericFormat(column.format) ? 'text-right tabular-nums' : 'text-left');

/** Scrollable table of every returned row. */
export const DataTable = ({ result }: AnswerViewProps) => (
  <div className="mt-2 max-h-80 overflow-auto rounded-xl border border-slate-200">
    <table className="w-full text-sm">
      <thead className="sticky top-0 bg-slate-100 text-xs text-slate-600">
        <tr>
          {mapArray(result.columns, (column) => (
            <th key={column.key} scope="col" className={`px-3 py-2 font-medium ${alignClass(column)}`}>
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {mapArray(result.rows, (row, index) => (
          <tr key={index} className="hover:bg-slate-50">
            {mapArray(result.columns, (column) => (
              <td key={column.key} className={`px-3 py-2 whitespace-nowrap text-slate-700 ${alignClass(column)}`}>
                {formatValue(row[column.key], column.format)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
