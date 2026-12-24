import { MAJIK_SKU_SECURITY_LIMITS } from "../security/limits.js";
import { createSafeDataProjection, freezeClassApi } from "../security/safe-data.js";
/** Stable machine-readable codes returned by common MajikSKU validation. */
export const MAJIK_SKU_VALIDATION_CODES = Object.freeze({
  idRequired: "majik-sku.id.required",
  nameRequired: "majik-sku.name.required",
  slugRequired: "majik-sku.slug.required",
  timestampInvalid: "majik-sku.timestamp.invalid",
  lastUpdateInvalid: "majik-sku.last_update.invalid",
  metadataInvalid: "majik-sku.metadata.invalid",
  categoryRequired: "majik-sku.metadata.category.required",
  typeRequired: "majik-sku.metadata.type.required",
  skuInvalid: "majik-sku.metadata.sku.invalid",
  descriptionInvalid: "majik-sku.metadata.description.invalid",
  descriptionTextRequired: "majik-sku.metadata.description.text.required",
  descriptionHtmlInvalid: "majik-sku.metadata.description.html.invalid",
  descriptionSeoInvalid: "majik-sku.metadata.description.seo.invalid",
  photosInvalid: "majik-sku.metadata.photos.invalid",
  photoInvalid: "majik-sku.metadata.photos.item.invalid",
  limitExceeded: "majik-sku.limit.exceeded",
  dataInvalid: "majik-sku.data.invalid",
  settingsInvalid: "majik-sku.settings.invalid",
  statusRequired: "majik-sku.settings.status.required",
  visibilityRequired: "majik-sku.settings.visibility.required",
  systemSettingsInvalid: "majik-sku.settings.system.invalid",
  restrictedFlagInvalid: "majik-sku.settings.system.isRestricted.invalid",
  restrictedUntilInvalid: "majik-sku.settings.system.restrictedUntil.invalid"
} as const);

/** Union of all stable validation issue codes exposed by this package. */
export type MajikSKUValidationCode =
  (typeof MAJIK_SKU_VALIDATION_CODES)[keyof typeof MAJIK_SKU_VALIDATION_CODES];

/** One validation problem, including its stable code and field path. */
export interface MajikSKUValidationIssue {
  /** Stable machine-readable identifier for the problem. */
  readonly code: string;
  /** Dot- or bracket-separated path identifying the invalid field. */
  readonly field: string;
  /** Human-readable explanation of what is invalid. */
  readonly message: string;
}

/** Immutable snapshot of validation issues in their original evaluation order. */
export class MajikSKUValidationResult {
  /** True when the result contains no issues. */
  readonly valid: boolean;
  /** Frozen validation issues in the order they were collected. */
  readonly issues: readonly MajikSKUValidationIssue[];

  /** Create an immutable result from the supplied validation issues. */
  constructor(issues: readonly MajikSKUValidationIssue[] = []) {
    const snapshot = createSafeDataProjection(issues, "validation issues") as unknown as readonly MajikSKUValidationIssue[];
    if (!Array.isArray(snapshot) || snapshot.length > MAJIK_SKU_SECURITY_LIMITS.validationIssues) {
      throw new TypeError("Validation issues must be an array containing no more than " + MAJIK_SKU_SECURITY_LIMITS.validationIssues + " entries.");
    }
    const copied: MajikSKUValidationIssue[] = [];
    for (let index = 0; index < snapshot.length; index += 1) {
      const issue = snapshot[index] as MajikSKUValidationIssue;
      if (issue === null || typeof issue !== "object" || typeof issue.code !== "string" || typeof issue.field !== "string" || typeof issue.message !== "string") {
        throw new TypeError("Validation issue entries must contain string code, field, and message properties.");
      }
      copied.push(Object.freeze({ code: issue.code, field: issue.field, message: issue.message }));
    }
    this.issues = Object.freeze(copied);
    this.valid = this.issues.length === 0;
    Object.freeze(this);
  }

  /** Combine results in argument order without changing any source result. */
  static combine(...results: MajikSKUValidationResult[]): MajikSKUValidationResult {
    if (results.length > MAJIK_SKU_SECURITY_LIMITS.validationIssues) {
      throw new TypeError("Cannot combine more than " + MAJIK_SKU_SECURITY_LIMITS.validationIssues + " validation results.");
    }
    const snapshot = createSafeDataProjection(results, "validation results") as unknown as readonly { issues: readonly MajikSKUValidationIssue[] }[];
    const issues: MajikSKUValidationIssue[] = [];
    for (const result of snapshot) {
      if (result === null || typeof result !== "object" || !Array.isArray(result.issues)) throw new TypeError("Validation results must expose an issues array.");
      for (const issue of result.issues) {
        if (issues.length >= MAJIK_SKU_SECURITY_LIMITS.validationIssues) throw new TypeError("Combined validation issues exceed the maximum of " + MAJIK_SKU_SECURITY_LIMITS.validationIssues + ".");
        issues.push(issue);
      }
    }
    return new MajikSKUValidationResult(issues);
  }
}

/** Error thrown when a SKU fails validation through a throwing API. */
export class MajikSKUValidationError extends Error {
  /** Complete immutable validation result that caused this error. */
  readonly result: MajikSKUValidationResult;
  /** Convenience reference to the issues in `result`. */
  readonly issues: readonly MajikSKUValidationIssue[];

  /** Create an error from a validation result. */
  constructor(result: MajikSKUValidationResult) {
    const snapshot = createSafeDataProjection(result, "validation result") as unknown as { issues: readonly MajikSKUValidationIssue[] };
    if (!Array.isArray(snapshot.issues) || snapshot.issues.length > MAJIK_SKU_SECURITY_LIMITS.validationIssues) throw new TypeError("A validation error requires a bounded validation result.");
    super(snapshot.issues.map((issue) => issue.field + ": " + issue.message).join("; "));
    this.name = "MajikSKUValidationError";
    this.result = result;
    this.issues = Object.freeze([...snapshot.issues]);
  }
}

freezeClassApi(MajikSKUValidationResult);
freezeClassApi(MajikSKUValidationError);
