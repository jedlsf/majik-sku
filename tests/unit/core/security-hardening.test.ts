import { describe, expect, it } from "vitest";
import type { MajikSKUCapability } from "../../../src/index.js";
import {
  MAJIK_SKU_SECURITY_LIMITS,
  createSafeDataProjection,
  safeJsonStringify,
  slugify,
  createSKU,
  MajikSKUCapabilityRegistry
} from "../../../src/index.js";

function createInput() {
  return { id: "sku-security-test", name: "Security Test", category: "tests", type: "example", description: "A test SKU." };
}

describe("bounded data inspection", () => {
  it("accepts the nesting boundary and rejects the next level", () => {
    let accepted: unknown = "leaf";
    for (let index = 0; index < MAJIK_SKU_SECURITY_LIMITS.objectNesting; index += 1) accepted = { child: accepted };
    expect(() => createSafeDataProjection(accepted)).not.toThrow();
    expect(() => createSafeDataProjection({ child: accepted })).toThrow(/nesting depth/);
  });

  it("bounds own properties per object", () => {
    const accepted = Object.fromEntries(Array.from({ length: MAJIK_SKU_SECURITY_LIMITS.objectProperties }, (_, index) => ["key" + index, index]));
    expect(() => createSafeDataProjection(accepted)).not.toThrow();
    expect(() => createSafeDataProjection({ ...accepted, overflow: true })).toThrow(/property count/);
  });

  it("rejects circular references and accessors without executing getters", () => {
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    expect(() => createSafeDataProjection(circular)).toThrow(/circular reference/);
    let calls = 0;
    const accessor = Object.defineProperty({}, "secret", { enumerable: true, get() { calls += 1; return "value"; } });
    expect(() => createSafeDataProjection(accessor)).toThrow(/data property/);
    expect(calls).toBe(0);
  });

  it("uses safe projections for direct SKU JSON serialization", () => {
    const sku = createSKU(createInput());
    let toJSONCalls = 0;
    class MoneyLike {
      readonly amount = 750;
      toJSON() { toJSONCalls += 1; return "unsafe"; }
    }
    (sku.metadata as unknown as Record<string, unknown>).customValue = new MoneyLike();
    const serialized = JSON.stringify(sku);
    expect(serialized).toContain('"amount":750');
    expect(toJSONCalls).toBe(0);
  });

  it("projects custom class own data without invoking prototype getters or toJSON", () => {
    let getterCalls = 0;
    let toJSONCalls = 0;
    class MoneyLike {
      readonly amount = 125;
      readonly currency = "PHP";
      get displayValue() { getterCalls += 1; return "PHP 125"; }
      toJSON() { toJSONCalls += 1; return "unsafe"; }
    }
    const snapshot = createSafeDataProjection({ money: new MoneyLike() }) as unknown as { money: { amount: number; currency: string } };
    expect(snapshot.money).toMatchObject({ amount: 125, currency: "PHP" });
    expect(safeJsonStringify({ money: new MoneyLike() })).toContain('"amount":125');
    expect(getterCalls).toBe(0);
    expect(toJSONCalls).toBe(0);
  });

  it("enforces the aggregate UTF-8 JSON payload limit", () => {
    expect(() => createSafeDataProjection({ x: "a".repeat(MAJIK_SKU_SECURITY_LIMITS.aggregatePayloadBytes - 8) })).not.toThrow();
    expect(() => createSafeDataProjection({ x: "a".repeat(MAJIK_SKU_SECURITY_LIMITS.aggregatePayloadBytes - 7) })).toThrow(/aggregate payload size/);
  });
});

describe("SKU field and collection limits", () => {
  it("bounds the standalone slug utility", () => {
    expect(slugify("s".repeat(MAJIK_SKU_SECURITY_LIMITS.slugLength))).toHaveLength(MAJIK_SKU_SECURITY_LIMITS.slugLength);
    expect(() => slugify("s".repeat(MAJIK_SKU_SECURITY_LIMITS.slugLength + 1))).toThrow(/characters/);
  });

  it("enforces ID, name, category, and type bounds", () => {
    const idAccepted = createInput(); idAccepted.id = "i".repeat(MAJIK_SKU_SECURITY_LIMITS.idLength);
    expect(() => createSKU(idAccepted)).not.toThrow();
    const id = createInput(); id.id = "i".repeat(MAJIK_SKU_SECURITY_LIMITS.idLength + 1);
    expect(() => createSKU(id)).toThrow(/id/);
    const name = createInput(); name.name = "n".repeat(MAJIK_SKU_SECURITY_LIMITS.nameLength + 1);
    expect(() => createSKU(name)).toThrow(/name/);
    const category = createInput(); category.category = "c".repeat(MAJIK_SKU_SECURITY_LIMITS.categoryLength + 1);
    expect(() => createSKU(category)).toThrow(/metadata.category/);
    const type = createInput(); type.type = "t".repeat(MAJIK_SKU_SECURITY_LIMITS.typeLength + 1);
    expect(() => createSKU(type)).toThrow(/metadata.type/);
  });

  it("counts Unicode code points rather than UTF-16 code units", () => {
    const accepted = createInput();
    accepted.id = "😀".repeat(MAJIK_SKU_SECURITY_LIMITS.idLength);
    expect(() => createSKU(accepted)).not.toThrow();
    const rejected = createInput();
    rejected.id = "😀".repeat(MAJIK_SKU_SECURITY_LIMITS.idLength + 1);
    expect(() => createSKU(rejected)).toThrow(/id/);
  });

  it("enforces description text, HTML, and SEO limits", () => {
    const accepted = createInput(); accepted.description = "x".repeat(MAJIK_SKU_SECURITY_LIMITS.descriptionTextBytes);
    const sku = createSKU(accepted);
    expect(() => sku.setDescriptionHTML("h".repeat(MAJIK_SKU_SECURITY_LIMITS.htmlDescriptionBytes + 1))).toThrow(/description.html/);
    expect(() => sku.setDescriptionSEO("s".repeat(MAJIK_SKU_SECURITY_LIMITS.seoDescriptionLength + 1))).toThrow(/description.seo/);
  });

  it("enforces photo entry and URL/path bounds", () => {
    const sku = createSKU(createInput());
    sku.setPhotos(Array.from({ length: MAJIK_SKU_SECURITY_LIMITS.photoEntries }, (_, index) => "photo/" + index));
    expect(sku.metadata.photos).toHaveLength(MAJIK_SKU_SECURITY_LIMITS.photoEntries);
    expect(() => sku.setPhotos(new Array(MAJIK_SKU_SECURITY_LIMITS.photoEntries + 1).fill("p"))).toThrow(/entries/);
    expect(() => sku.setPhotos(["p".repeat(MAJIK_SKU_SECURITY_LIMITS.photoPathLength + 1)])).toThrow(/characters/);
  });

  it("rejects factory accessors without invoking them", () => {
    let calls = 0;
    const input = Object.defineProperty(createInput(), "name", { enumerable: true, get() { calls += 1; return "unsafe"; } });
    expect(() => createSKU(input)).toThrow(/data property/);
    expect(calls).toBe(0);
  });
});

describe("capability limits", () => {
  it("enforces the key length and maximum registration count", () => {
    const registry = new MajikSKUCapabilityRegistry();
    expect(() => registry.register({ key: "k".repeat(MAJIK_SKU_SECURITY_LIMITS.capabilityKeyLength + 1) })).toThrow(/characters/);
    for (let index = 0; index < MAJIK_SKU_SECURITY_LIMITS.capabilityRegistrations; index += 1) registry.register({ key: "capability-" + index });
    expect(registry.size).toBe(MAJIK_SKU_SECURITY_LIMITS.capabilityRegistrations);
    expect(() => registry.register({ key: "overflow" })).toThrow(/registrations/);
  });

  it("bounds capability configuration graphs", () => {
    const registry = new MajikSKUCapabilityRegistry();
    expect(() => registry.register({
      key: "large-config",
      config: { value: "x".repeat(MAJIK_SKU_SECURITY_LIMITS.aggregatePayloadBytes) }
    })).toThrow(/aggregate payload size/);
  });

  it("rejects capability key accessors without invoking them", () => {
    let calls = 0;
    const capability = Object.defineProperty({}, "key", { enumerable: true, get() { calls += 1; return "unsafe"; } });
    const registry = new MajikSKUCapabilityRegistry();
    expect(() => registry.register(capability as unknown as MajikSKUCapability)).toThrow(/data property/);
    expect(calls).toBe(0);
  });
});
