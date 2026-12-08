/**
 * @file Reusable copy-with-feedback hook used by every copy button.
 */

import { useEffect, useState } from 'react';
import { COPY_FEEDBACK_MS } from '../data/app.constants';

export type CopyStatus = 'idle' | 'copied' | 'error';

/** Runs a copy function and exposes a status that resets after a short delay. */
export const useCopyToClipboard = (copy: () => Promise<void>) => {
  const [status, setStatus] = useState<CopyStatus>('idle');

  useEffect(() => {
    if (status === 'idle') return;
    const timer = setTimeout(() => setStatus('idle'), COPY_FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [status]);

  const handleCopy = async () => {
    try {
      await copy();
      setStatus('copied');
    } catch {
      setStatus('error');
    }
  };

  return { status, handleCopy };
};
