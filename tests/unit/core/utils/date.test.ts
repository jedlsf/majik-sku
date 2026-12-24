import { describe, expect, it } from "vitest";
import { isValidISODateString } from "../../../../src/index.js";

describe("isValidISODateString", () => {
  it("accepts canonical ISO-8601 UTC timestamps", () => {
    expect(isValidISODateString("2026-12-24T00:00:00.000Z")).toBe(true);
  });

  it("rejects non-canonical date representations", () => {
    expect(isValidISODateString("2026-12-24")).toBe(false);
    expect(isValidISODateString("2026-12-24T08:00:00+08:00")).toBe(false);
    expect(isValidISODateString("not-a-date")).toBe(false);
  });

  it("rejects values that are not strings", () => {
    expect(isValidISODateString(null)).toBe(false);
    expect(isValidISODateString(123)).toBe(false);
    expect(isValidISODateString({})).toBe(false);
  });
});
