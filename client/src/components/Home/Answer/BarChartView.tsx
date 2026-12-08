/**
 * @file Bar chart (Recharts). Single y-axis, fixed series colours, 4px rounded bar ends,
 * hover tooltip, legend only for 2+ series; switches to horizontal bars for long/many labels.
 */

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CHART_SERIES_COLORS, CHART_THEME } from '../../../data/chart.constants';
import { mapArray } from '../../../lib/array';
import { horizontalChartHeight, shouldUseHorizontalBars } from '../../../lib/chart';
import { formatCompactValue, formatValue } from '../../../lib/format';
import { findColumn, getChartSeries } from '../../../lib/table';
import type { CellValue } from '../../../types/api.types';
import type { AnswerViewProps } from '../../../types/ui.types';

const TICK = { fill: CHART_THEME.axisText, fontSize: CHART_THEME.axisFontSize };

/** Category comparison chart. */
export const BarChartView = ({ result }: AnswerViewProps) => {
  const { xKey = '', yKeys } = result.visualization;
  const series = getChartSeries(result.columns, yKeys);
  const xFormat = findColumn(result.columns, xKey)?.format ?? 'text';
  const valueFormat = series[0]?.format ?? 'number';
  const horizontal = shouldUseHorizontalBars(result.rows, xKey);
  const height = horizontal ? horizontalChartHeight(result.rows.length, CHART_THEME.height) : CHART_THEME.height;

  const categoryAxis = {
    dataKey: xKey,
    tick: TICK,
    tickLine: false,
    axisLine: false,
    tickFormatter: (value: CellValue) => formatValue(value, xFormat),
  };
  const valueAxis = {
    tick: TICK,
    tickLine: false,
    axisLine: false,
    tickFormatter: (value: number) => formatCompactValue(value, valueFormat),
  };

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={result.rows} layout={horizontal ? 'vertical' : 'horizontal'} margin={CHART_THEME.margin}>
        <CartesianGrid stroke={CHART_THEME.grid} horizontal={!horizontal} vertical={horizontal} />
        {horizontal ? (
          <>
            <XAxis type="number" {...valueAxis} />
            <YAxis type="category" width={150} {...categoryAxis} />
          </>
        ) : (
          <>
            <XAxis type="category" {...categoryAxis} />
            <YAxis type="number" width={72} {...valueAxis} />
          </>
        )}
        <Tooltip
          cursor={{ fill: '#f1f5f9' }}
          formatter={(value) => formatValue(value as CellValue, valueFormat)}
          labelFormatter={(label) => formatValue(label as CellValue, xFormat)}
        />
        {series.length > 1 && <Legend />}
        {mapArray(series, (column, index) => (
          <Bar
            key={column.key}
            dataKey={column.key}
            name={column.label}
            fill={CHART_SERIES_COLORS[index % CHART_SERIES_COLORS.length]}
            radius={horizontal ? [0, 4, 4, 0] : CHART_THEME.barRadius}
            maxBarSize={CHART_THEME.barMaxSize}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
};
