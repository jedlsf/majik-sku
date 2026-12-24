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
/** Immutable result containing validation status and ordered issues. */
export class MajikSKUValidationResult {
  /** True when the result contains no issues. */
  readonly valid: boolean;
  /** Frozen validation issues in the order they were collected. */
  readonly issues: readonly MajikSKUValidationIssue[];

  /** Create an immutable result from the supplied validation issues. */
  constructor(issues: readonly MajikSKUValidationIssue[] = []) {
    this.issues = Object.freeze(
      issues.map((issue) => Object.freeze({ ...issue }))
    );
    this.valid = this.issues.length === 0;
    Object.freeze(this);
  }

  /** Combine results in argument order without changing any source result. */
  /** Combine results in argument order without modifying the source results. */
  static combine(...results: MajikSKUValidationResult[]): MajikSKUValidationResult {
    return new MajikSKUValidationResult(
      results.flatMap((result) => result.issues)
    );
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
    super(
      result.issues
        .map((issue) => issue.field + ": " + issue.message)
        .join("; ")
    );
    this.name = "MajikSKUValidationError";
    this.result = result;
    this.issues = result.issues;
  }
}
