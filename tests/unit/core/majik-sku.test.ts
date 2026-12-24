import { afterEach, describe, expect, it, vi } from "vitest";
import { MajikSKU } from "../../../src/index.js";
import type {
  MajikSKUBaseMetadata,
  MajikSKUInit,
  MajikSKUSettings
} from "../../../src/index.js";

type ExampleStatus = "active" | "inactive";
type ExampleVisibility = "public" | "private";

interface ExampleMetadata extends MajikSKUBaseMetadata<"physical" | "digital"> {
  attributes: Readonly<Record<string, string>>;
}
interface ExampleSettings extends MajikSKUSettings<ExampleStatus, ExampleVisibility> {
  allowBackorder: boolean;
}

class ExampleSKU extends MajikSKU<ExampleMetadata, ExampleSettings, string> {
  override readonly __type = "ExampleSKU";

  constructor(init: MajikSKUInit<ExampleMetadata, ExampleSettings, string>) {
    super(init);
  }
}

function createSKU(): ExampleSKU {
  return new ExampleSKU({
    id: "sku_example_001",
    name: "Example Product",
    metadata: {
      sku: "EXAMPLE-001",
      category: "Examples",
      type: "physical",
      description: { text: "A typed example SKU." },
      attributes: { material: "steel" }
    },
    settings: {
      status: "active",
      visibility: "private",
      allowBackorder: false
    },
    timestamp: "2026-12-24T00:00:00.000Z",
    last_update: "2026-12-24T00:00:00.000Z"
  });
}

afterEach(() => {
  vi.useRealTimers();
});

describe("MajikSKU", () => {
  it("preserves subclass metadata and settings", () => {
    const sku = createSKU();
    expect(sku.metadata.attributes.material).toBe("steel");
    expect(sku.settings.allowBackorder).toBe(false);
    expect(sku.type).toBe("physical");
  });

  it("updates shared metadata through chainable setters", () => {
    const sku = createSKU();
    const result = sku
      .setName("  Updated Product  ")
      .setCategory("Updated Category")
      .setSKU("UPDATED-001")
      .setDescriptionText("Updated description")
      .setDescriptionSEO("Search description")
      .setType("digital")
      .setStatus("inactive")
      .setVisibility("public");

    expect(result).toBe(sku);
    expect(sku.name).toBe("Updated Product");
    expect(sku.slug).toBe("updated-product");
    expect(sku.category).toBe("Updated Category");
    expect(sku.sku).toBe("UPDATED-001");
    expect(sku.seo).toBe("Search description");
    expect(sku.type).toBe("digital");
    expect(sku.status).toBe("inactive");
    expect(sku.visibility).toBe("public");
  });

  it("removes optional SKU and SEO fields when cleared", () => {
    const sku = createSKU();
    sku.setSKU().setDescriptionSEO();
    expect(sku.sku).toBeUndefined();
    expect(sku.metadata).not.toHaveProperty("sku");
    expect(sku.metadata.description).not.toHaveProperty("seo");
    expect(sku.seo).toBe("A typed example SKU.");
  });

  it("copies photos and rejects empty photo entries", () => {
    const sku = createSKU();
    sku.setPhotos(["https://example.com/front.png"]);
    expect(sku.metadata.photos).toEqual(["https://example.com/front.png"]);
    expect(() => sku.setPhotos([" "])).toThrow("photos[0]");
  });

  it("updates restrictions without losing subclass settings", () => {
    const sku = createSKU();
    sku.setRestricted(true);
    expect(sku.isRestricted).toBe(true);
    expect(sku.settings.allowBackorder).toBe(false);
  });

  it("validates and serializes the shared base shape", () => {
    const sku = createSKU();
    expect(sku.validateBase()).toBe(true);
    expect(sku.toBaseJSON()).toMatchObject({
      __type: "ExampleSKU",
      __object: "json",
      id: "sku_example_001",
      category: "Examples",
      type: "physical",
      status: "active"
    });
  });

  it("reports validation failures in mutable metadata", () => {
    const sku = createSKU();
    sku.metadata.description.text = " ";
    expect(sku.validateBase()).toBe(false);
    expect(() => sku.validateBase(true)).toThrow("metadata.description.text");
  });

  it("updates last_update when common state changes", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-24T01:00:00.000Z"));
    const sku = createSKU();
    vi.setSystemTime(new Date("2026-12-24T02:00:00.000Z"));
    sku.setName("Changed Name");
    expect(sku.last_update).toBe("2026-12-24T02:00:00.000Z");
  });

  it("rejects non-canonical timestamps", () => {
    const init: MajikSKUInit<ExampleMetadata, ExampleSettings, string> = {
      id: "sku_invalid_date",
      name: "Invalid Date",
      metadata: {
        category: "Examples",
        type: "physical",
        description: { text: "Invalid date fixture." },
        attributes: {}
      },
      settings: {
        status: "active",
        visibility: "private",
        allowBackorder: false
      },
      timestamp: "not-a-date"
    };
    expect(() => new ExampleSKU(init)).toThrow("timestamp must be a canonical");
  });
});
