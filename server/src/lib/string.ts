/**
 * @file Small string helpers.
 */

/** "credit_volume" → "Credit Volume" */
export const humanize = (identifier: string): string =>
  identifier
    .split('_')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
