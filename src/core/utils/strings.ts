import { assertCharacterLimit, assertUtf8ByteLimit } from "../security/limits.js";

/**
 * Trim and return a required string.
 * @throws {TypeError} When the value is empty or contains only whitespace.
 */
export function assertNonEmptyString(value: string, fieldName: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new TypeError(fieldName + " must be a non-empty string.");
  }
  return value.trim();
}

/** Check whether an unknown value is a non-empty string after trimming. */
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export { assertCharacterLimit, assertUtf8ByteLimit };
