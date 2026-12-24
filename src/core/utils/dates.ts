/** Validate a canonical ISO-8601 UTC timestamp (Date#toISOString format). */
export function isValidISODateString(value: unknown): boolean {
  if (typeof value !== "string") {
    return false;
  }

  if (value.length > 32) return false;

  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString() === value;
}
