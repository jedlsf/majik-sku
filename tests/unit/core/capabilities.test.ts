import { describe, expect, it } from "vitest";
import {
  MajikSKUCapabilityRegistry,
  type MajikSKUCapability
} from "../../../src/index.js";

interface InventoryConfig {
  readonly warehouseId: string;
}

interface InventoryCapability
  extends MajikSKUCapability<InventoryConfig, "majik.product.inventory"> {
  readonly availableUnits: number;
}

interface PricingConfig {
  readonly priceBookId: string;
}

interface PricingCapability
  extends MajikSKUCapability<PricingConfig, "majik.product.pricing"> {
  readonly priceBookId: string;
}

type ProductCapability = InventoryCapability | PricingCapability;

const inventory: InventoryCapability = {
  key: "majik.product.inventory",
  config: { warehouseId: "warehouse-001" },
  availableUnits: 12
};

const pricing: PricingCapability = {
  key: "majik.product.pricing",
  config: { priceBookId: "retail-default" },
  priceBookId: "retail-default"
};

describe("MajikSKUCapabilityRegistry", () => {
  it("registers capabilities by key and preserves object identity and order", () => {
    const registry = new MajikSKUCapabilityRegistry<ProductCapability>();

    registry.register(inventory).register(pricing);

    expect(registry.size).toBe(2);
    expect(registry.has("majik.product.inventory")).toBe(true);
    expect(registry.get("majik.product.inventory")).toBe(inventory);
    expect(registry.get("majik.product.pricing")).toBe(pricing);
    expect(registry.list()).toEqual([inventory, pricing]);
  });

  it("rejects empty, whitespace-only, or untrimmed keys", () => {
    const registry = new MajikSKUCapabilityRegistry();

    expect(() => registry.register({ key: "" })).toThrow(TypeError);
    expect(() => registry.register({ key: "   " })).toThrow(TypeError);
    expect(() => registry.register({ key: " majik.product.inventory" })).toThrow(
      TypeError
    );
    expect(() => registry.register({ key: "majik.product.inventory " })).toThrow(
      TypeError
    );
    expect(registry.size).toBe(0);
  });

  it("rejects duplicate keys without replacing the existing capability", () => {
    const registry = new MajikSKUCapabilityRegistry<ProductCapability>();
    const replacement: InventoryCapability = {
      ...inventory,
      availableUnits: 99
    };

    registry.register(inventory);

    expect(() => registry.register(replacement)).toThrow(
      "Capability 'majik.product.inventory' is already registered."
    );
    expect(registry.get("majik.product.inventory")).toBe(inventory);
    expect(registry.size).toBe(1);
  });

  it("unregisters one capability and reports missing keys", () => {
    const registry = new MajikSKUCapabilityRegistry<ProductCapability>();
    registry.register(inventory).register(pricing);

    expect(registry.unregister("majik.product.inventory")).toBe(true);
    expect(registry.unregister("majik.product.inventory")).toBe(false);
    expect(registry.has("majik.product.inventory")).toBe(false);
    expect(registry.get("majik.product.pricing")).toBe(pricing);
    expect(registry.size).toBe(1);
  });

  it("returns a frozen snapshot without freezing the capability objects", () => {
    const registry = new MajikSKUCapabilityRegistry<ProductCapability>();
    registry.register(inventory).register(pricing);

    const snapshot = registry.list();
    registry.unregister("majik.product.inventory");

    expect(Object.isFrozen(snapshot)).toBe(true);
    expect(snapshot).toEqual([inventory, pricing]);
    expect(Object.isFrozen(inventory)).toBe(false);
    expect(registry.list()).toEqual([pricing]);
  });

  it("clears all registrations", () => {
    const registry = new MajikSKUCapabilityRegistry<ProductCapability>();
    registry.register(inventory).register(pricing);

    registry.clear();

    expect(registry.size).toBe(0);
    expect(registry.list()).toEqual([]);
  });
});
