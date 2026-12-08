/**
 * @file Single-purpose array helpers. Components and composed helpers use these
 * instead of calling Array methods inline, so behaviour stays consistent and testable.
 */

/** Wrapper over Array.find. */
export const findElementFromArray = <T>(items: readonly T[], predicate: (item: T) => boolean): T | undefined =>
  items.find(predicate);

/** Wrapper over Array.map. */
export const mapArray = <T, R>(items: readonly T[], mapper: (item: T, index: number) => R): R[] => items.map(mapper);

/** Wrapper over Array.filter. */
export const filterArray = <T>(items: readonly T[], predicate: (item: T) => boolean): T[] => items.filter(predicate);

/** Wrapper over Array.some. */
export const someInArray = <T>(items: readonly T[], predicate: (item: T) => boolean): boolean => items.some(predicate);

/** True when the array is missing or has no items. */
export const isEmptyArray = <T>(items: readonly T[] | undefined): boolean => !items || items.length === 0;

/** Last item of an array, if any. */
export const lastElement = <T>(items: readonly T[]): T | undefined => items[items.length - 1];

/** Items whose `key` property equals `value`. */
export const filterByKey = <T, K extends keyof T>(items: readonly T[], key: K, value: T[K]): T[] =>
  filterArray(items, (item) => item[key] === value);

/** First item whose `key` property equals `value`. */
export const findByKey = <T, K extends keyof T>(items: readonly T[], key: K, value: T[K]): T | undefined =>
  findElementFromArray(items, (item) => item[key] === value);
