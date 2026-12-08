/**
 * @file Small, single-purpose array helpers.
 */

/** Returns the first item matching the predicate. */
export const findElement = <T>(items: readonly T[], predicate: (item: T) => boolean): T | undefined =>
  items.find(predicate);

/** Maps every item with the given mapper. */
export const mapItems = <T, R>(items: readonly T[], mapper: (item: T, index: number) => R): R[] =>
  items.map(mapper);

/** True when the array has at least one item. */
export const isNonEmpty = <T>(items: readonly T[] | undefined): items is readonly [T, ...T[]] =>
  Array.isArray(items) && items.length > 0;

/** Returns values that appear more than once. */
export const findDuplicates = (items: readonly string[]): string[] =>
  items.filter((item, index) => items.indexOf(item) !== index);
