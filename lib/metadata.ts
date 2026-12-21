/** A product metadata value as returned by the Dodo Payments API. */
export type MetadataValue = string | number | boolean;

/**
 * Read a metadata entry that is expected to be a string.
 * Returns `undefined` when the entry is missing or is a number or boolean.
 */
export function metadataString(
  meta: Readonly<Record<string, MetadataValue>> | null | undefined,
  key: string,
): string | undefined {
  const value = meta?.[key];
  return typeof value === "string" ? value : undefined;
}
