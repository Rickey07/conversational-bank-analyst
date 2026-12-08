/**
 * @file Chart styling constants. Series colours are a validated, colour-blind-safe categorical
 * palette applied in fixed order (never cycled).
 */

export const CHART_SERIES_COLORS = ['#257de0', '#f47230', '#00b894', '#f2a600'] as const;

export const CHART_THEME = {
  height: 300,
  grid: '#e5e7eb',
  axisText: '#64748b',
  axisFontSize: 12,
  barRadius: [4, 4, 0, 0] as [number, number, number, number],
  barMaxSize: 48,
  lineWidth: 2,
  dotRadius: 4,
  activeDotRadius: 6,
  margin: { top: 8, right: 16, bottom: 8, left: 8 },
  imageScale: 2,
  imageBackground: '#ffffff',
} as const;
