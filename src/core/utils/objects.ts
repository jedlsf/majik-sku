/**
 * Narrow unknown input to a plain record, excluding arrays and class instances.
 */
export function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null) return false;
  try {
    const prototype: object | null = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
  } catch {
    return false;
  }
}

/**
 * Return a shallow copy of own enumerable data properties.
 *
 * The shallow-copy contract is preserved; property accessors and unreadable
 * proxy descriptors are rejected rather than executed.
 */
export function copyRecord<TRecord extends Record<string, unknown>>(value: TRecord): TRecord {
  if (typeof value !== "object" || value === null) throw new TypeError("record must be an object.");
  let keys: PropertyKey[];
  try { keys = Reflect.ownKeys(value); }
  catch { throw new TypeError("record contains unreadable properties."); }
  if (keys.length > 512) throw new TypeError("record exceeds the maximum property count of 512.");

  const copy: Record<PropertyKey, unknown> = {};
  for (const key of keys) {
    let descriptor: PropertyDescriptor | undefined;
    try { descriptor = Object.getOwnPropertyDescriptor(value, key); }
    catch { throw new TypeError("record contains unreadable properties."); }
    if (descriptor === undefined || !descriptor.enumerable) continue;
    if (!("value" in descriptor)) throw new TypeError("record properties must be data properties.");
    Object.defineProperty(copy, key, {
      value: descriptor.value,
      enumerable: true,
      configurable: true,
      writable: true
    });
  }
  return copy as TRecord;
}
