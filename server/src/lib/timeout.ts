/**
 * @file Promise timeout helper used around LLM calls.
 */

export const TIMEOUT_ERROR_NAME = 'TimeoutError';

/** Rejects with a TimeoutError if the promise does not settle within `ms`. */
export const withTimeout = <T>(promise: Promise<T>, ms: number): Promise<T> => {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      const error = new Error(`Timed out after ${ms}ms`);
      error.name = TIMEOUT_ERROR_NAME;
      reject(error);
    }, ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
};
