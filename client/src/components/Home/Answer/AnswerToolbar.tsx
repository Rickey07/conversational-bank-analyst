/**
 * @file Copy actions for an answer, rendered from config (answer / data / chart).
 */

import type { RefObject } from 'react';
import { COPY_ACTIONS } from '../../../data/answer-views';
import { COPY_HANDLERS } from '../../../lib/answer-copy';
import { mapArray } from '../../../lib/array';
import type { QueryResult } from '../../../types/api.types';
import type { CopyActionId } from '../../../types/ui.types';
import { CopyButton } from '../../common/CopyButton';

type AnswerToolbarProps = {
  result: QueryResult;
  actions: readonly CopyActionId[];
  viewRef: RefObject<HTMLDivElement | null>;
};

/** One CopyButton per configured action. */
export const AnswerToolbar = ({ result, actions, viewRef }: AnswerToolbarProps) => (
  <div className="flex flex-wrap gap-1.5">
    {mapArray(actions, (id) => (
      <CopyButton
        key={id}
        label={COPY_ACTIONS[id].label}
        copiedLabel={COPY_ACTIONS[id].copiedLabel}
        onCopy={() => COPY_HANDLERS[id]({ result, viewElement: viewRef.current })}
      />
    ))}
  </div>
);
