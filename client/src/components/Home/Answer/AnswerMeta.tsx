/**
 * @file Footer with row count, duration, source and (outside production) the generated SQL.
 */

import { UI_TEXT } from '../../../data/ui-text';
import type { QueryResult } from '../../../types/api.types';

/** Small metadata line plus a collapsible SQL preview. */
export const AnswerMeta = ({ meta }: { meta: QueryResult['meta'] }) => (
  <footer className="space-y-1 border-t border-slate-100 pt-2 text-xs text-slate-400">
    <p>
      {UI_TEXT.source[meta.source]} · {meta.provider} · {UI_TEXT.rows(meta.rowCount)} · {UI_TEXT.duration(meta.durationMs)}
    </p>
    {meta.sql && (
      <details>
        <summary className="cursor-pointer select-none hover:text-slate-600">{UI_TEXT.showQuery}</summary>
        <pre className="mt-1 overflow-x-auto rounded-lg bg-slate-900 p-3 text-[11px] whitespace-pre-wrap text-slate-100">
          {meta.sql}
        </pre>
      </details>
    )}
  </footer>
);
