/**
 * Trim and return a required string.
 * @param value String to validate.
 * @param fieldName Name used in the error message.
 * @returns The trimmed string.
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
