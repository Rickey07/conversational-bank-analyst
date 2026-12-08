/**
 * @file Small string helpers.
 */

/** Collapses runs of whitespace and trims. */
export const normalizeWhitespace = (value: string): string => value.replace(/\s+/g, ' ').trim();

/** True when the string is empty after trimming. */
export const isBlank = (value: string | undefined | null): boolean => !value || value.trim().length === 0;

/** True when the trimmed string length is within the inclusive range. */
export const isLengthWithin = (value: string, min: number, max: number): boolean => {
  const length = value.trim().length;
  return length >= min && length <= max;
};
