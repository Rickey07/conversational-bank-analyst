/**
 * @file Boolean toggle hook.
 */

import { useState } from 'react';

/** Returns [value, toggle]. */
export const useToggle = (initial = false) => {
  const [value, setValue] = useState(initial);
  return [value, () => setValue((current) => !current)] as const;
};
