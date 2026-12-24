# MajikSKU Validation Contract Design

**Date:** 2026-12-24  
**Status:** Approved for implementation  
**Scope:** MajikSKU root validation API only

## Intent

Replace boolean-only validation and loosely structured error arrays with a composable validation contract. Callers and subclasses need machine-readable, stable issue codes, readable messages, and a way to aggregate validation from the common SKU contract and domain-specific invariants. Explicit validation should not require exception-driven control flow.

## Goals

- Give every base validation failure a stable `majik-sku.*` code.
- Represent validation as an immutable result containing ordered issues.
- Let subclasses append their own issues while preserving base issues.
- Provide one explicit throwing API, `assertValid()`, for callers that need an exception.
- Keep constructor validation limited to fields owned by MajikSKU; never dispatch to subclass overrides during base construction.
- Expose the public validation API from the package facades.
- Replace boolean validation tests and add runtime and compile-time contract coverage.

## Non-goals

- Do not migrate MajikProduct, MajikService, or MajikSubscription.
- Do not design capability registration/composition semantics.
- Do not change base serialization, metadata/settings shape, ID generation, money handling, or lifecycle behavior.
- Do not add CI or runtime dependencies.
- Do not promise backward compatibility for the pre-1.0 validation API.

## Approaches considered

1. **Structured result with stable codes (selected).** A result object carries immutable issues and composes in a predictable order. This supports UI/API consumers and subclass validation without forcing exceptions.
2. **Boolean result plus optional throwing flag.** This is compact but hides failure details unless callers switch to exceptions, and a boolean cannot aggregate domain-specific issues.
3. **Exception-only validation.** It exposes details only through exceptional control flow and makes normal validation previews awkward.

Approach 1 is selected because the root needs a stable contract that can be consumed by both interactive callers and future domain subclasses.

## Public contract

### Issue

`MajikSKUValidationIssue` has three required readonly string properties:

- `code`: stable machine-readable identifier.
- `field`: field path in the validated object.
- `message`: human-readable explanation.

The code remains a string so subclasses can use their own namespaces without depending on root-owned enumerations.

### Base issue codes

Export `MAJIK_SKU_VALIDATION_CODES` as a readonly constant object and `MajikSKUValidationCode` as its value union. Use these exact values:

| Constant key | Code |
| --- | --- |
| `idRequired` | `majik-sku.id.required` |
| `nameRequired` | `majik-sku.name.required` |
| `slugRequired` | `majik-sku.slug.required` |
| `timestampInvalid` | `majik-sku.timestamp.invalid` |
| `lastUpdateInvalid` | `majik-sku.last_update.invalid` |
| `metadataInvalid` | `majik-sku.metadata.invalid` |
| `categoryRequired` | `majik-sku.metadata.category.required` |
| `typeRequired` | `majik-sku.metadata.type.required` |
| `skuInvalid` | `majik-sku.metadata.sku.invalid` |
| `descriptionInvalid` | `majik-sku.metadata.description.invalid` |
| `descriptionTextRequired` | `majik-sku.metadata.description.text.required` |
| `descriptionHtmlInvalid` | `majik-sku.metadata.description.html.invalid` |
| `descriptionSeoInvalid` | `majik-sku.metadata.description.seo.invalid` |
| `photosInvalid` | `majik-sku.metadata.photos.invalid` |
| `photoInvalid` | `majik-sku.metadata.photos.item.invalid` |
| `settingsInvalid` | `majik-sku.settings.invalid` |
| `statusRequired` | `majik-sku.settings.status.required` |
| `visibilityRequired` | `majik-sku.settings.visibility.required` |
| `systemSettingsInvalid` | `majik-sku.settings.system.invalid` |
| `restrictedFlagInvalid` | `majik-sku.settings.system.isRestricted.invalid` |
| `restrictedUntilInvalid` | `majik-sku.settings.system.restrictedUntil.invalid` |

The field path and validation condition remain as they are today; only the issue structure and stable code are added.

### Result

`MajikSKUValidationResult` is constructed from a readonly issue array and exposes:

- `readonly valid: boolean`
- `readonly issues: readonly MajikSKUValidationIssue[]`
- `static combine(...results: readonly MajikSKUValidationResult[]): MajikSKUValidationResult`

The constructor defensively copies and freezes issue objects and the issue array. The result instance is immutable. `combine` preserves input result order and the order of issues inside each result; it does not deduplicate issues.

### Error

`MajikSKUValidationError` is constructed from a `MajikSKUValidationResult`, exposes that result as `readonly result`, and exposes `readonly issues` as the result's issue list for convenient access. Its message joins each issue as `field: message` in issue order. It is thrown only when the result is invalid.

### MajikSKU methods

- `validateBase(): MajikSKUValidationResult` evaluates only root-owned invariants.
- `validateSelf(): MajikSKUValidationResult` returns the base result by default and is overridable by subclasses.
- `assertValid(): this` invokes `validateSelf()`; returns the same instance when valid and throws `MajikSKUValidationError` with the complete result when invalid.

The previous boolean return types and `throwError` parameters are removed. This is an intentional pre-1.0 breaking change.

### Subclass aggregation

A subclass overrides `validateSelf()`, calls `super.validateSelf()`, creates a result for its own issues, and combines them in base-first order. Domain code owns its own stable namespace, e.g. `majik-product.inventory.stock.invalid`.

The base constructor must continue to use a private, base-only collector and must not call `validateSelf()` or any overridable method. This prevents validation from observing subclass fields before subclass initialization.

## Error mapping and compatibility

Every condition already checked by the base collector receives exactly one code from the table above. Existing field paths and messages are preserved. If a field has multiple invalid parts, each issue retains its own field path and code. The constructor still rejects invalid base state immediately, but the thrown error now carries the structured result.

This changes the public validation API. The package is pre-1.0 and does not need to preserve the removed boolean/throw-flag signatures.

## Validation strategy

- Runtime tests cover issue codes, result immutability, aggregation order, error payload/message, base validation, subclass validation, and constructor non-dispatch.
- Update existing MajikSKU tests to assert `.valid` and use `assertValid()`.
- Type tests assert the exact public types, subclass method return types, and `assertValid(): this`.
- Run `npm run check` and inspect emitted declarations when a dependency-capable local checkout is available.

## Implementation boundaries

Only MajikSKU core validation, public exports, focused tests, and project documentation are in scope. MajikProduct/Service/Subscription migration remains a later, separately designed project.
