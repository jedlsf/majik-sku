import { describe, expect, it } from "vitest";
import { copyRecord, isPlainRecord } from "../../../../src/index.js";

describe("isPlainRecord", () => {
  it("accepts ordinary and null-prototype records", () => {
    expect(isPlainRecord({ name: "SKU" })).toBe(true);
    expect(isPlainRecord(Object.create(null))).toBe(true);
  });

  it("rejects arrays, class instances, null, and primitives", () => {
    class Example {
      value = 1;
    }

    expect(isPlainRecord([])).toBe(false);
    expect(isPlainRecord(new Example())).toBe(false);
    expect(isPlainRecord(null)).toBe(false);
    expect(isPlainRecord("sku")).toBe(false);
    expect(isPlainRecord(1)).toBe(false);
  });

  it("rejects revoked proxies without throwing", () => {
    const revocable = Proxy.revocable({}, {});
    revocable.revoke();

    expect(isPlainRecord(revocable.proxy)).toBe(false);
  });
});

describe("copyRecord", () => {
  it("returns a shallow copy without mutating the source", () => {
    const source = { sku: "SKU-001", attributes: { color: "orange" } };
    const copy = copyRecord(source);

    expect(copy).not.toBe(source);
    expect(copy).toEqual(source);
    expect(copy.attributes).toBe(source.attributes);
    copy.sku = "SKU-002";
    expect(source.sku).toBe("SKU-001");
  });
});
