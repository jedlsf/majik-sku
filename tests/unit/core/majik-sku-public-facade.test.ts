import { afterEach, describe, expect, it, vi } from "vitest";
import {
  MajikSKURecord,
  MajikSKUValidationError,
  MajikSKUValidationResult,
  createSKU
} from "../../../src/majik-sku.js";
import type {
  MajikSKUBaseMetadata,
  MajikSKUSettings,
  MajikSKUUpdate
} from "../../../src/majik-sku.js";

interface InventoryMetadata extends MajikSKUBaseMetadata {
  stock: number;
}

interface InventorySettings
  extends MajikSKUSettings<"draft" | "active", "public" | "private"> {
  warehouseId: string;
}

class InventorySKU extends MajikSKURecord<
  InventoryMetadata,
  InventorySettings,
  string
> {
  override readonly __type = "InventorySKU";

  override validateSelf(): MajikSKUValidationResult {
    const base = super.validateSelf();
    const domain =
      this.metadata.stock < 0
        ? new MajikSKUValidationResult([
            {
              code: "majik.product.inventory.stock.invalid",
              field: "metadata.stock",
              message: "must be a non-negative number"
            }
          ])
        : new MajikSKUValidationResult();
    return MajikSKUValidationResult.combine(base, domain);
  }
}

function createInventorySKU(): InventorySKU {
  return new InventorySKU({
    id: "product-001",
    name: "Inventory Product",
    metadata: {
      category: "Products",
      type: "physical",
      description: { text: "Inventory-backed product." },
      stock: 12
    },
    settings: {
      status: "draft",
      visibility: "private",
      warehouseId: "warehouse-001"
    },
    timestamp: "2026-12-24T00:00:00.000Z",
    last_update: "2026-12-24T00:00:00.000Z"
  });
}

afterEach(() => {
  vi.useRealTimers();
});

describe("public MajikSKU facade", () => {
  it("creates a usable generic SKU with conservative defaults", () => {
    const photos = ["https://example.com/item.png"];
    const sku = createSKU({
      id: "sku-001",
      name: "Generic Item",
      category: "General",
      type: "generic",
      photos
    });

    photos.push("https://example.com/second.png");

    expect(sku).toBeInstanceOf(MajikSKURecord);
    expect(sku.id).toBe("sku-001");
    expect(sku.slug).toBe("generic-item");
    expect(sku.metadata.description.text).toBe("Generic Item");
    expect(sku.metadata.photos).toEqual(["https://example.com/item.png"]);
    expect(sku.status).toBe("draft");
    expect(sku.visibility).toBe("private");
    expect(sku.isRestricted).toBe(false);
  });

  it("accepts compact description and explicit lifecycle defaults", () => {
    const sku = createSKU({
      id: "sku-002",
      name: "Named Item",
      category: "General",
      type: "generic",
      description: "A short item description.",
      status: "active",
      visibility: "public"
    });

    expect(sku.metadata.description).toEqual({
      text: "A short item description."
    });
    expect(sku.status).toBe("active");
    expect(sku.visibility).toBe("public");
  });

  it("bulk-updates common fields, metadata, and settings fluently", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-24T02:00:00.000Z"));

    const sku = createInventorySKU();
    const returned = sku.update({
      name: "Updated Inventory Product",
      metadata: { category: "Updated Products", stock: 10 },
      settings: { status: "active", visibility: "public" }
    });

    expect(returned).toBe(sku);
    expect(sku.name).toBe("Updated Inventory Product");
    expect(sku.slug).toBe("updated-inventory-product");
    expect(sku.metadata.category).toBe("Updated Products");
    expect(sku.metadata.stock).toBe(10);
    expect(sku.settings.status).toBe("active");
    expect(sku.settings.visibility).toBe("public");
    expect(sku.last_update).toBe("2026-12-24T02:00:00.000Z");
  });

  it("provides focused metadata and settings update helpers", () => {
    const sku = createInventorySKU();

    sku
      .updateMetadata({ stock: 8 })
      .updateSettings({ warehouseId: "warehouse-002" });

    expect(sku.metadata.stock).toBe(8);
    expect(sku.settings.warehouseId).toBe("warehouse-002");
  });

  it("rolls an invalid domain update back without changing the update timestamp", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-24T03:00:00.000Z"));

    const sku = createInventorySKU();
    const previousMetadata = sku.metadata;
    const previousSettings = sku.settings;
    const previousTimestamp = sku.last_update;

    expect(() => sku.update({ metadata: { stock: -1 } })).toThrow(
      MajikSKUValidationError
    );
    expect(sku.metadata).toBe(previousMetadata);
    expect(sku.settings).toBe(previousSettings);
    expect(sku.metadata.stock).toBe(12);
    expect(sku.last_update).toBe(previousTimestamp);
  });

  it("rejects accessor-backed update fields without invoking getters", () => {
    const sku = createInventorySKU();
    let getterCalled = false;
    const input = Object.defineProperty({}, "name", {
      enumerable: true,
      get(): string {
        getterCalled = true;
        throw new Error("must not execute");
      }
    });

    expect(() =>
      sku.update(input as MajikSKUUpdate<InventoryMetadata, InventorySettings>)
    ).toThrow(TypeError);
    expect(getterCalled).toBe(false);
    expect(sku.name).toBe("Inventory Product");
  });

  it("supports restriction and unrestriction management helpers", () => {
    const sku = createSKU({
      id: "sku-003",
      name: "Restricted Item",
      category: "General",
      type: "generic"
    });

    sku.restrict("2027-01-01T00:00:00.000Z");
    expect(sku.isRestricted).toBe(true);
    expect(sku.settings.system?.restrictedUntil).toBe("2027-01-01T00:00:00.000Z");

    sku.unrestrict();
    expect(sku.isRestricted).toBe(false);
    expect(sku.settings.system?.restrictedUntil).toBeUndefined();
  });

  it("touches last_update without changing other fields", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-24T04:00:00.000Z"));

    const sku = createInventorySKU();
    const name = sku.name;
    sku.touch();

    expect(sku.name).toBe(name);
    expect(sku.last_update).toBe("2026-12-24T04:00:00.000Z");
  });

  it("serializes through toJSON and preserves generic metadata/settings", () => {
    const sku = createInventorySKU();
    const serialized = sku.serialize();
    const parsed = JSON.parse(serialized) as {
      __type: string;
      __object: string;
      name: string;
      metadata: { stock: number };
      settings: { warehouseId: string };
    };

    expect(parsed.__type).toBe("InventorySKU");
    expect(parsed.__object).toBe("json");
    expect(parsed.name).toBe("Inventory Product");
    expect(parsed.metadata.stock).toBe(12);
    expect(parsed.settings.warehouseId).toBe("warehouse-001");
    expect(JSON.stringify(sku)).toBe(serialized);
  });

  it("allows subclasses to extend the JSON projection", () => {
    class ExtendedSKU extends MajikSKURecord<
      InventoryMetadata,
      InventorySettings,
      string
    > {
      override readonly __type = "ExtendedSKU";
      readonly externalReference = "external-001";

      override toJSON(): ReturnType<MajikSKURecord<InventoryMetadata, InventorySettings, string>["toJSON"]> & {
        readonly externalReference: string;
      } {
        return {
          ...super.toJSON(),
          externalReference: this.externalReference
        };
      }
    }

    const sku = new ExtendedSKU({
      id: "product-002",
      name: "Extended Product",
      metadata: {
        category: "Products",
        type: "physical",
        description: { text: "Extended product." },
        stock: 1
      },
      settings: {
        status: "active",
        visibility: "public",
        warehouseId: "warehouse-001"
      }
    });

    expect(JSON.parse(sku.serialize())).toMatchObject({
      externalReference: "external-001"
    });
  });
});
