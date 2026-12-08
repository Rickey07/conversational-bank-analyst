/**
 * @file SQL identifier quoting and alias helpers.
 */

const SAFE_IDENTIFIER = /^[a-z_][a-z0-9_]*$/i;

/** Defence in depth: identifiers come from the catalog, but are still checked and quoted. */
export const quoteIdentifier = (name: string): string => {
  if (!SAFE_IDENTIFIER.test(name)) throw new Error(`Unsafe SQL identifier: ${name}`);
  return `"${name}"`;
};

/** Turns "table.column" into a safe output alias "table_column". */
export const toAlias = (columnRef: string): string => columnRef.replace('.', '_');
