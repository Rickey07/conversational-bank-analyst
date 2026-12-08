/**
 * @file Line chart (Recharts) for trends over time: 2px lines, visible markers, crosshair tooltip.
 */

import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CHART_SERIES_COLORS, CHART_THEME } from '../../../data/chart.constants';
import { mapArray } from '../../../lib/array';
import { formatCompactValue, formatValue } from '../../../lib/format';
import { findColumn, getChartSeries } from '../../../lib/table';
import type { CellValue } from '../../../types/api.types';
import type { AnswerViewProps } from '../../../types/ui.types';

const TICK = { fill: CHART_THEME.axisText, fontSize: CHART_THEME.axisFontSize };

/** Time-series chart. */
export const LineChartView = ({ result }: AnswerViewProps) => {
  const { xKey = '', yKeys } = result.visualization;
  const series = getChartSeries(result.columns, yKeys);
  const xFormat = findColumn(result.columns, xKey)?.format ?? 'text';
  const valueFormat = series[0]?.format ?? 'number';

  return (
    <ResponsiveContainer width="100%" height={CHART_THEME.height}>
      <LineChart data={result.rows} margin={CHART_THEME.margin}>
        <CartesianGrid stroke={CHART_THEME.grid} vertical={false} />
        <XAxis
          dataKey={xKey}
          tick={TICK}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value: CellValue) => formatValue(value, xFormat)}
        />
        <YAxis
          width={72}
          tick={TICK}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value: number) => formatCompactValue(value, valueFormat)}
        />
        <Tooltip
          formatter={(value) => formatValue(value as CellValue, valueFormat)}
          labelFormatter={(label) => formatValue(label as CellValue, xFormat)}
        />
        {series.length > 1 && <Legend />}
        {mapArray(series, (column, index) => (
          <Line
            key={column.key}
            type="monotone"
            dataKey={column.key}
            name={column.label}
            stroke={CHART_SERIES_COLORS[index % CHART_SERIES_COLORS.length]}
            strokeWidth={CHART_THEME.lineWidth}
            dot={{ r: CHART_THEME.dotRadius, strokeWidth: 2, fill: '#ffffff' }}
            activeDot={{ r: CHART_THEME.activeDotRadius }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
};
