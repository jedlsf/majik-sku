import { afterEach, describe, expect, it, vi } from "vitest";
import { MAJIK_SKU_BASE_SCHEMA_VERSION, MajikSKU } from "../../../src/index.js";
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

function createInit(): MajikSKUInit<ExampleMetadata, ExampleSettings, string> {
  return {
    id: "sku_example_001",
    name: "Example Product",
    metadata: {
      sku: "EXAMPLE-001",
      category: "Examples",
      type: "physical",
      description: { text: "A typed example SKU." },
      photos: ["https://example.com/front.png"],
      attributes: { material: "steel" }
    },
    settings: {
      status: "active",
      visibility: "private",
      allowBackorder: false
    },
    timestamp: "2026-12-24T00:00:00.000Z",
    last_update: "2026-12-24T00:00:00.000Z"
  };
}

function createSKU(): ExampleSKU {
  return new ExampleSKU(createInit());
}

afterEach(() => {
  vi.useRealTimers();
});

describe("MajikSKU", () => {
  it("preserves subclass metadata and settings in the base JSON projection", () => {
    const sku = createSKU();
    const json = sku.toBaseJSON();

    expect(json.metadata.attributes.material).toBe("steel");
    expect(json.settings.allowBackorder).toBe(false);
    expect(json.type).toBe("physical");
    expect(json.__object).toBe("json");
  });

  it("returns a versioned, frozen outer projection while retaining nested references", () => {
    const sku = createSKU();
    const first = sku.toBaseJSON();
    const second = sku.toBaseJSON();

    expect(MAJIK_SKU_BASE_SCHEMA_VERSION).toBe(1);
    expect(first.baseSchemaVersion).toBe(MAJIK_SKU_BASE_SCHEMA_VERSION);
    expect(first).not.toBe(second);
    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.metadata)).toBe(false);
    expect(Object.isFrozen(first.settings)).toBe(false);
    expect(first.metadata).toBe(sku.metadata);
    expect(first.settings).toBe(sku.settings);
  });

  it("keeps live metadata and settings mutable without implicit timestamp updates", () => {
    const sku = createSKU();
    const previousUpdate = sku.last_update;

    sku.metadata.description.text = "Changed directly";
    sku.settings.allowBackorder = true;

    expect(sku.metadata.description.text).toBe("Changed directly");
    expect(sku.settings.allowBackorder).toBe(true);
    expect(sku.last_update).toBe(previousUpdate);
    expect(sku.validateSelf().valid).toBe(true);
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

  it("rejects an explicitly empty optional SKU during construction", () => {
    const init = createInit();
    init.metadata.sku = " ";

    expect(() => new ExampleSKU(init)).toThrow("metadata.sku");
  });

  it("rejects empty optional HTML and SEO content during construction", () => {
    const htmlInit = createInit();
    htmlInit.metadata.description.html = " ";
    expect(() => new ExampleSKU(htmlInit)).toThrow("metadata.description.html");

    const seoInit = createInit();
    seoInit.metadata.description.seo = "";
    expect(() => new ExampleSKU(seoInit)).toThrow("metadata.description.seo");
  });

  it("rejects malformed photo entries during construction", () => {
    const init = createInit();
    init.metadata.photos = ["https://example.com/front.png", "  "];

    expect(() => new ExampleSKU(init)).toThrow("metadata.photos[1]");
  });

  it("rejects sparse photo arrays during construction", () => {
    const init = createInit();
    init.metadata.photos = new Array<string>(1);

    expect(() => new ExampleSKU(init)).toThrow("metadata.photos[0]");
  });

  it("rejects malformed system restriction settings during construction", () => {
    const init = createInit();
    init.settings.system = {
      isRestricted: false,
      restrictedUntil: "tomorrow"
    };

    expect(() => new ExampleSKU(init)).toThrow("settings.system.restrictedUntil");
  });

  it("copies photos and rejects empty photo entries", () => {
    const sku = createSKU();
    const sourcePhotos = ["https://example.com/front.png"];
    sku.setPhotos(sourcePhotos);
    sourcePhotos[0] = "https://example.com/changed.png";

    expect(sku.metadata.photos).toEqual(["https://example.com/front.png"]);
    expect(() => sku.setPhotos([" "])).toThrow("photos[0]");
  });

  it("rejects sparse photo arrays through the setter without replacing existing photos", () => {
    const sku = createSKU();
    const previousPhotos = sku.metadata.photos;
    const sparsePhotos = new Array<string>(2);
    sparsePhotos[0] = "https://example.com/front.png";

    expect(() => sku.setPhotos(sparsePhotos)).toThrow("photos[1]");
    expect(sku.metadata.photos).toBe(previousPhotos);
    expect(sku.validateBase().valid).toBe(true);
  });

  it("updates restrictions without losing subclass settings", () => {
    const sku = createSKU();
    sku.setRestricted(true);

    expect(sku.isRestricted).toBe(true);
    expect(sku.settings.allowBackorder).toBe(false);
  });

  it("validates and serializes the shared base shape", () => {
    const sku = createSKU();

    expect(sku.validateBase().valid).toBe(true);
    expect(sku.toBaseJSON()).toMatchObject({
      __type: "ExampleSKU",
      __object: "json",
      id: "sku_example_001",
      category: "Examples",
      type: "physical",
      status: "active"
    });
  });

  it("reports invalid mutable status and visibility", () => {
    const sku = createSKU();
    Object.assign(sku.settings, { status: "", visibility: "" });

    const result = sku.validateBase();

    expect(result.valid).toBe(false);
    expect(result.issues.map((issue) => issue.field)).toEqual([
      "settings.status",
      "settings.visibility"
    ]);
    expect(() => sku.assertValid()).toThrow("settings.status");
    expect(() => sku.assertValid()).toThrow("settings.visibility");
  });

  it("reports validation failures in mutable metadata", () => {
    const sku = createSKU();
    sku.metadata.description.text = " ";

    expect(sku.validateBase().valid).toBe(false);
    expect(() => sku.assertValid()).toThrow("metadata.description.text");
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
    const init = createInit();
    init.timestamp = "not-a-date";

    expect(() => new ExampleSKU(init)).toThrow("timestamp: must be a canonical");
  });
});
