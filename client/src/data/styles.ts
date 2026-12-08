/**
 * @file Reusable Tailwind class maps for shared components (variants and sizes).
 */

export const BUTTON_BASE =
  'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50';

export const BUTTON_VARIANTS = {
  primary: 'bg-blue-600 text-white hover:bg-blue-700',
  secondary: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
  ghost: 'text-slate-600 hover:bg-slate-100',
} as const;

export const BUTTON_SIZES = {
  sm: 'px-2.5 py-1 text-xs',
  md: 'px-4 py-2 text-sm',
} as const;

export const COPY_STATUS_STYLES = {
  idle: '',
  copied: 'border-emerald-300 text-emerald-700',
  error: 'border-red-300 text-red-700',
} as const;
