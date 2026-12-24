import { assertCharacterLimit, MAJIK_SKU_SECURITY_LIMITS } from "../security/limits.js";
import { assertNonEmptyString } from "./strings.js";

/** Create a URL-friendly slug within the shared SKU name/slug limits. */
export function slugify(value: string): string {
  const boundedValue = assertCharacterLimit(value, MAJIK_SKU_SECURITY_LIMITS.nameLength, "value");
  const normalized = assertNonEmptyString(boundedValue, "value")
    .normalize("NFKC")
    .toLocaleLowerCase();

  const slug = normalized
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");

  if (slug.length === 0) {
    throw new TypeError("value must contain at least one letter or number.");
  }
  return assertCharacterLimit(slug, MAJIK_SKU_SECURITY_LIMITS.slugLength, "slug");
}
