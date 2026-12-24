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
  readonly validationMarker: string;
}

interface ValidationSettings extends MajikSKUSettings<"active", "private"> {
  readonly validationEnabled: boolean;
}

class ValidationSKU extends MajikSKU<ValidationMetadata, ValidationSettings> {
  override readonly __type = "ValidationSKU";

  constructor(init: MajikSKUInit<ValidationMetadata, ValidationSettings>) {
    super(init);
  }
}

function createInit(): MajikSKUInit<ValidationMetadata, ValidationSettings> {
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
  it("returns stable codes for every current base validation condition", () => {
    const init = createInit();
    init.name = " ";
    init.slug = " ";
    init.timestamp = "not-a-date";
    init.last_update = "not-a-date";
    init.metadata.category = " ";
    init.metadata.type = " ";
    init.metadata.sku = " ";
    init.metadata.description = {} as ValidationMetadata["description"];
    init.metadata.photos = [" "];
    init.settings.status = " " as "active";
    init.settings.visibility = " " as "private";
    init.settings.system = {
      isRestricted: "yes" as unknown as boolean,
      restrictedUntil: "tomorrow"
    };

    const sku = new ValidationSKU(init);
    const result = sku.validateBase();

    expect(result.valid).toBe(false);
    expect(result.issues.map((issue) => issue.code)).toEqual([
      MAJIK_SKU_VALIDATION_CODES.nameRequired,
      MAJIK_SKU_VALIDATION_CODES.slugRequired,
      MAJIK_SKU_VALIDATION_CODES.timestampInvalid,
      MAJIK_SKU_VALIDATION_CODES.lastUpdateInvalid,
      MAJIK_SKU_VALIDATION_CODES.categoryRequired,
      MAJIK_SKU_VALIDATION_CODES.typeRequired,
      MAJIK_SKU_VALIDATION_CODES.skuInvalid,
      MAJIK_SKU_VALIDATION_CODES.descriptionTextRequired,
      MAJIK_SKU_VALIDATION_CODES.photosInvalid,
      MAJIK_SKU_VALIDATION_CODES.statusRequired,
      MAJIK_SKU_VALIDATION_CODES.visibilityRequired,
      MAJIK_SKU_VALIDATION_CODES.restrictedFlagInvalid,
      MAJIK_SKU_VALIDATION_CODES.restrictedUntilInvalid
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
