import { describe, expect, it } from "vitest";
import {
  MAJIK_SKU_VALIDATION_CODES,
  MajikSKUValidationError,
  MajikSKUValidationResult
} from "../../../src/index.js";
import type { MajikSKUValidationIssue } from "../../../src/index.js";

const invalidNameIssue: MajikSKUValidationIssue = {
  code: MAJIK_SKU_VALIDATION_CODES.nameRequired,
  field: "name",
  message: "must be a non-empty string"
};

describe("MajikSKUValidationResult", () => {
  it("represents an empty result as valid", () => {
    const result = new MajikSKUValidationResult();

    expect(result.valid).toBe(true);
    expect(result.issues).toEqual([]);
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.issues)).toBe(true);
  });

  it("defensively copies and freezes issues", () => {
    const sourceIssue = { ...invalidNameIssue };
    const sourceIssues = [sourceIssue];
    const result = new MajikSKUValidationResult(sourceIssues);

    sourceIssue.message = "changed";
    sourceIssues.push({
      code: "majik-sku.slug.required",
      field: "slug",
      message: "must be a non-empty string"
    });

    expect(result.valid).toBe(false);
    expect(result.issues).toEqual([invalidNameIssue]);
    expect(Object.isFrozen(result.issues[0])).toBe(true);
  });

  it("combines results in input order without mutating source results", () => {
    const nameResult = new MajikSKUValidationResult([invalidNameIssue]);
    const slugIssue: MajikSKUValidationIssue = {
      code: MAJIK_SKU_VALIDATION_CODES.slugRequired,
      field: "slug",
      message: "must be a non-empty string"
    };
    const slugResult = new MajikSKUValidationResult([slugIssue]);

    const combined = MajikSKUValidationResult.combine(
      nameResult,
      new MajikSKUValidationResult(),
      slugResult
    );

    expect(combined.valid).toBe(false);
    expect(combined.issues).toEqual([invalidNameIssue, slugIssue]);
    expect(nameResult.issues).toEqual([invalidNameIssue]);
    expect(slugResult.issues).toEqual([slugIssue]);
  });

  it("creates a structured error that retains its result and ordered issues", () => {
    const result = new MajikSKUValidationResult([invalidNameIssue]);
    const error = new MajikSKUValidationError(result);

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("MajikSKUValidationError");
    expect(error.message).toBe("name: must be a non-empty string");
    expect(error.result).toBe(result);
    expect(error.issues).toBe(result.issues);
  });

  it("exports stable root validation code values", () => {
    expect(MAJIK_SKU_VALIDATION_CODES.idRequired).toBe("majik-sku.id.required");
    expect(MAJIK_SKU_VALIDATION_CODES.restrictedUntilInvalid).toBe(
      "majik-sku.settings.system.restrictedUntil.invalid"
    );
  });
});
