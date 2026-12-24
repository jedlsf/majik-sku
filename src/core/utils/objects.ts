/** Narrow unknown input to a plain record, excluding arrays and class instances. */
export function isPlainRecord(
  value: unknown
): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  try {
    const prototype: object | null = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
  } catch {
    return false;
  }
}

/** Return a shallow copy of a plain record without losing its value types. */
export function copyRecord<TRecord extends Record<string, unknown>>(
  value: TRecord
): TRecord {
  return { ...value };
}
