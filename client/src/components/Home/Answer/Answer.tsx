/**
 * @file Answer card: title, copy toolbar, text summary, the visualization chosen by the server,
 * an optional data table toggle and query metadata. Everything is driven by ANSWER_VIEW_CONFIG.
 */

import { Suspense, useRef } from 'react';
import { ANSWER_VIEW_CONFIG } from '../../../data/answer-views';
import { UI_TEXT } from '../../../data/ui-text';
import { useToggle } from '../../../hooks/useToggle';
import type { QueryResult } from '../../../types/api.types';
import { Button } from '../../common/Button';
import { Spinner } from '../../common/Spinner';
import { AnswerMeta } from './AnswerMeta';
import { AnswerToolbar } from './AnswerToolbar';
import { DataTable } from './DataTable';
import { TextAnswer } from './TextAnswer';
import { ANSWER_VIEW_COMPONENTS } from './answer.registry';

/** Renders one successful query result. */
export const Answer = ({ result }: { result: QueryResult }) => {
  const viewRef = useRef<HTMLDivElement>(null);
  const [showData, toggleData] = useToggle();
  const config = ANSWER_VIEW_CONFIG[result.visualization.type];
  const View = ANSWER_VIEW_COMPONENTS[result.visualization.type];

  return (
    <article className="max-w-full space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="font-semibold text-slate-900">{result.title}</h3>
        <AnswerToolbar result={result} actions={config.copyActions} viewRef={viewRef} />
      </header>

      <TextAnswer text={result.answer} />

      {View && result.rows.length > 0 && (
        <div ref={viewRef}>
          <Suspense fallback={<Spinner label={UI_TEXT.loadingView} />}>
            <View result={result} />
          </Suspense>
        </div>
      )}

      {config.showDataToggle && result.rows.length > 0 && (
        <div>
          <Button variant="ghost" size="sm" onClick={toggleData} aria-expanded={showData}>
            {showData ? UI_TEXT.hideData : UI_TEXT.showData}
          </Button>
          {showData && <DataTable result={result} />}
        </div>
      )}

      <AnswerMeta meta={result.meta} />
    </article>
  );
};
