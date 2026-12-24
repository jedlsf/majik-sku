import { assertNonEmptyString } from "./strings.js";

/** Create a URL-friendly slug while preserving non-Latin letters and numbers. */
export function slugify(value: string): string {
  const normalized = assertNonEmptyString(value, "value")
    .normalize("NFKC")
    .toLocaleLowerCase();

  const slug = normalized
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");

  if (slug.length === 0) {
    throw new TypeError("value must contain at least one letter or number.");
  }
  return slug;
}
