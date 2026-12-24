import { describe, expect, it } from "vitest";
import { slugify } from "../../../../src/core/utils/slug.js";

describe("slugify", () => {
  it("normalizes whitespace and punctuation", () => {
    expect(slugify("  Majik SKU: Core & Catalog  ")).toBe("majik-sku-core-catalog");
  });
  it("preserves letters from non-Latin scripts", () => {
    expect(slugify("商品 SKU")).toBe("商品-sku");
  });
  it("rejects an empty value", () => {
    expect(() => slugify("   ")).toThrow("value must be a non-empty string");
  });
});
