/**
 * @file Scrolls an anchor element into view whenever a trigger value changes (chat auto-scroll).
 */

import { useEffect, useRef } from 'react';

/** Returns a ref to attach to the element that should be kept in view. */
export const useScrollIntoView = <T extends HTMLElement>(trigger: unknown) => {
  const ref = useRef<T>(null);
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [trigger]);
  return ref;
};
