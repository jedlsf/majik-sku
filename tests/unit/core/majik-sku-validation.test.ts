import { describe, expect, it } from "vitest";
import {
  MAJIK_SKU_VALIDATION_CODES,
  MajikSKU,
  MajikSKUValidationError,
  MajikSKUValidationResult
} from "../../../src/index.js";
import type {
  MajikSKUBaseMetadata,
  MajikSKUInit,
  MajikSKUSettings
} from "../../../src/index.js";

interface ValidationMetadata extends MajikSKUBaseMetadata<"product"> {
  validationMarker: string;
}

interface ValidationSettings extends MajikSKUSettings<"active", "private"> {
  validationEnabled: boolean;
}

class ValidationSKU extends MajikSKU<ValidationMetadata, ValidationSettings> {
  override readonly __type = "ValidationSKU";

  constructor(init: MajikSKUInit<ValidationMetadata, ValidationSettings, string>) {
    super(init);
  }
}

function createInit(): MajikSKUInit<ValidationMetadata, ValidationSettings, string> {
  return {
    id: "sku_validation_001",
    name: "Validation SKU",
    metadata: {
      category: "Validation",
      type: "product",
      description: { text: "A validation fixture." },
      validationMarker: "fixture"
    },
    settings: {
      status: "active",
      visibility: "private",
      validationEnabled: true
    },
    timestamp: "2026-12-24T00:00:00.000Z",
    last_update: "2026-12-24T00:00:00.000Z"
  };
}

class DomainValidatedSKU extends ValidationSKU {
  override validateSelf(): MajikSKUValidationResult {
    const domainResult = new MajikSKUValidationResult([
      {
        code: "majik-example.inventory.stock.invalid",
        field: "inventory.stock",
        message: "must be a non-negative integer"
      }
    ]);

    return MajikSKUValidationResult.combine(super.validateSelf(), domainResult);
  }
}

class ConstructorTrackingSKU extends ValidationSKU {
  static validationCalls = 0;

  override validateSelf(): MajikSKUValidationResult {
    ConstructorTrackingSKU.validationCalls += 1;
    return super.validateSelf();
  }
}

describe("MajikSKU validation", () => {
  it("emits stable codes for all mutable base validation conditions", () => {
    const sku = new ValidationSKU(createInit());
    Object.assign(sku, {
      id: "",
      name: " ",
      slug: " ",
      timestamp: "not-a-date",
      last_update: "not-a-date"
    });
    Object.assign(sku.metadata, {
      category: " ",
      type: " ",
      sku: " ",
      photos: {}
    });
    Object.assign(sku.metadata.description, {
      text: " ",
      html: " ",
      seo: " "
    });
    Object.assign(sku.settings, {
      status: " ",
      visibility: " ",
      system: {
        isRestricted: "yes",
        restrictedUntil: "tomorrow"
      }
    });

    const result = sku.validateBase();

    expect(result.valid).toBe(false);
    expect(result.issues.map((issue) => issue.code)).toEqual([
      MAJIK_SKU_VALIDATION_CODES.idRequired,
      MAJIK_SKU_VALIDATION_CODES.nameRequired,
      MAJIK_SKU_VALIDATION_CODES.slugRequired,
      MAJIK_SKU_VALIDATION_CODES.timestampInvalid,
      MAJIK_SKU_VALIDATION_CODES.lastUpdateInvalid,
      MAJIK_SKU_VALIDATION_CODES.categoryRequired,
      MAJIK_SKU_VALIDATION_CODES.typeRequired,
      MAJIK_SKU_VALIDATION_CODES.skuInvalid,
      MAJIK_SKU_VALIDATION_CODES.descriptionTextRequired,
      MAJIK_SKU_VALIDATION_CODES.descriptionHtmlInvalid,
      MAJIK_SKU_VALIDATION_CODES.descriptionSeoInvalid,
      MAJIK_SKU_VALIDATION_CODES.photosInvalid,
      MAJIK_SKU_VALIDATION_CODES.statusRequired,
      MAJIK_SKU_VALIDATION_CODES.visibilityRequired,
      MAJIK_SKU_VALIDATION_CODES.restrictedFlagInvalid,
      MAJIK_SKU_VALIDATION_CODES.restrictedUntilInvalid
    ]);
  });

  it("emits codes for invalid metadata, settings, description, and system settings records", () => {
    const invalidRecords = new ValidationSKU(createInit());
    Object.assign(invalidRecords, { metadata: [], settings: [] });
    expect(invalidRecords.validateBase().issues.map((issue) => issue.code)).toEqual([
      MAJIK_SKU_VALIDATION_CODES.metadataInvalid,
      MAJIK_SKU_VALIDATION_CODES.settingsInvalid
    ]);

    const invalidNestedRecords = new ValidationSKU(createInit());
    Object.assign(invalidNestedRecords.metadata, { description: [] });
    Object.assign(invalidNestedRecords.settings, { system: "not-an-object" });
    expect(invalidNestedRecords.validateBase().issues.map((issue) => issue.code)).toEqual([
      MAJIK_SKU_VALIDATION_CODES.descriptionInvalid,
      MAJIK_SKU_VALIDATION_CODES.systemSettingsInvalid
    ]);
  });

  it("emits the photo item code for empty photo entries", () => {
    const sku = new ValidationSKU(createInit());
    sku.metadata.photos = [" "];

    expect(sku.validateBase().issues.map((issue) => issue.code)).toEqual([
      MAJIK_SKU_VALIDATION_CODES.photoInvalid
    ]);
  });

  it("aggregates base and subclass issues in base-first order", () => {
    const sku = new DomainValidatedSKU(createInit());
    sku.name = "";

    const result = sku.validateSelf();

    expect(result.valid).toBe(false);
    expect(result.issues.map((issue) => issue.code)).toEqual([
      MAJIK_SKU_VALIDATION_CODES.nameRequired,
      "majik-example.inventory.stock.invalid"
    ]);
  });

  it("does not invoke subclass validation while the base constructor runs", () => {
    ConstructorTrackingSKU.validationCalls = 0;

    const sku = new ConstructorTrackingSKU(createInit());

    expect(ConstructorTrackingSKU.validationCalls).toBe(0);
    expect(sku.validateSelf().valid).toBe(true);
    expect(ConstructorTrackingSKU.validationCalls).toBe(1);
  });

  it("returns the same instance from assertValid when valid", () => {
    const sku = new ValidationSKU(createInit());

    expect(sku.assertValid()).toBe(sku);
  });

  it("throws one structured error containing base and subclass failures", () => {
    const sku = new DomainValidatedSKU(createInit());
    sku.name = "";

    try {
      sku.assertValid();
      throw new Error("Expected assertValid() to throw.");
    } catch (error) {
      expect(error).toBeInstanceOf(MajikSKUValidationError);
      if (!(error instanceof MajikSKUValidationError)) {
        throw error;
      }
      expect(error.issues.map((issue) => issue.code)).toEqual([
        MAJIK_SKU_VALIDATION_CODES.nameRequired,
        "majik-example.inventory.stock.invalid"
      ]);
      expect(error.result.valid).toBe(false);
    }
  });
});
