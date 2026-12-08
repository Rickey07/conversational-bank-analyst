/**
 * @file Small ISO-date helpers used by the generators.
 */

const DAY_MS = 86_400_000;

/** Formats a Date as YYYY-MM-DD (UTC). */
export const toIsoDate = (date: Date): string => date.toISOString().slice(0, 10);

/** Returns the ISO date `days` after `isoDate`. */
export const addDays = (isoDate: string, days: number): string =>
  toIsoDate(new Date(Date.parse(isoDate) + days * DAY_MS));

/** Whole days between two ISO dates. */
export const daysBetween = (startIso: string, endIso: string): number =>
  Math.round((Date.parse(endIso) - Date.parse(startIso)) / DAY_MS);

/** Calendar month (1-12) of an ISO date. */
export const monthOf = (isoDate: string): number => Number(isoDate.slice(5, 7));
