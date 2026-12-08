/**
 * @file Loading indicator with an accessible label.
 */

/** Spinning ring followed by a text label. */
export const Spinner = ({ label }: { label: string }) => (
  <div role="status" className="flex items-center gap-2 text-sm text-slate-500">
    <span className="size-4 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" aria-hidden />
    {label}
  </div>
);
