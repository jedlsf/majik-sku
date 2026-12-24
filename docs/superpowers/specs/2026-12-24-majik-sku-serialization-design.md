# MajikSKU Base Serialization and Mutability — Design Specification

**Status:** Implemented in PR #3; awaiting merge
**Date:** 2026-12-24
**Repository:** https://github.com/jedlsf/majik-sku

## Intent

Make the common MajikSKU JSON projection version-aware and define the mutability boundary between the live SKU instance and its serialized base view. This gives downstream MajikProduct, MajikService, and MajikSubscription serializers a stable way to identify the common base contract without making the abstract root responsible for domain-specific parsing.

## Goals

- Add an explicit version marker for the shared MajikSKU base JSON contract.
- Expose the current base schema version as a public constant.
- Make the projected object's fields readonly at the TypeScript level and freeze its outer object at runtime.
- Preserve mutable metadata and settings on live MajikSKU instances.
- Make the projection's shallow/reference-sharing behavior explicit and test it.
- Keep subclass-specific serialization and deserialization owned by each concrete domain.
- Update the roadmap and checklist in the same change as the implementation.

## Non-goals

- Add a generic JSON.parse deserializer or static factory to MajikSKU.
- Deep-clone or deep-freeze arbitrary generic metadata/settings values.
- Transform, normalize, or serialize rich nested values such as MajikMoney in the base class.
- Add pricing, inventory, billing, finance, or other domain capabilities.
- Add runtime dependencies or CI workflows.

## Approaches considered

### 1. Deep clone and deep-freeze the serialized value

Rejected. TMetadata and TSettings are intentionally extensible and can contain rich domain values, including class instances such as future MajikMoney values. Generic cloning can strip prototypes, invoke unwanted serialization behavior, fail on unsupported/cyclic values, or change the value's meaning.

### 2. Make the live SKU metadata/settings immutable

Rejected. The current API intentionally exposes mutable metadata/settings, and downstream domain classes need to mutate domain-specific state. Freezing the root state would be a broad breaking change and would push domain mutation into unnecessary replacement APIs.

### 3. Versioned readonly projection over mutable live state — selected

The base contract emits a fresh, frozen outer projection with a baseSchemaVersion marker. Its TypeScript shape is deeply readonly, while metadata and settings remain the same references held by the live instance. This avoids silently copying or transforming generic values. The live instance remains mutable; callers must treat projected nested values as read-only.

## Serialization contract

- Export MAJIK_SKU_BASE_SCHEMA_VERSION with the literal value 1.
- Add baseSchemaVersion: typeof MAJIK_SKU_BASE_SCHEMA_VERSION to MajikSKUBaseJSON.
- All MajikSKUBaseJSON properties are readonly.
- The metadata and settings properties use a recursive readonly view type.
- toBaseJSON() returns a new outer object frozen with Object.freeze.
- The projection intentionally shares metadata and settings references with the source instance. The base does not clone nested values or call their toJSON methods.
- The version identifies only the common MajikSKU base envelope. Concrete serializers own any domain-specific schema version and migration behavior.
- The base class continues to have no static deserializer/parser.

## Mutability contract

- MajikSKU.metadata and MajikSKU.settings remain mutable on the live instance to preserve domain extensibility.
- The constructor continues to retain the supplied metadata/settings references; this change does not claim ownership isolation or deep cloning.
- Common setter methods update last_update as they do today.
- Direct mutations of metadata/settings do not automatically update last_update or run validation. Call validateSelf() when validation is required; domain subclasses remain responsible for timestamp behavior for their own direct mutations.
- The readonly base projection is a view, not an independent deep snapshot. Mutating nested values through untyped JavaScript or an unsafe cast can mutate the source instance; consumers should treat those nested values as read-only.

## Compatibility

This is an additive serialized field and a pre-1.0 type tightening. Consumers that construct MajikSKUBaseJSON values directly must add baseSchemaVersion. Consumers can branch on that field when interpreting the common base envelope. No package version or public class constructor changes are included.

## Acceptance criteria

1. The public root exports MAJIK_SKU_BASE_SCHEMA_VERSION with value 1.
2. toBaseJSON() includes baseSchemaVersion: 1.
3. Every top-level base JSON field is readonly in TypeScript.
4. Nested metadata/settings in the projected type are recursively readonly.
5. toBaseJSON() returns a fresh frozen outer object.
6. The projection retains the instance's exact metadata/settings references.
7. The live instance's metadata/settings remain mutable and common setters remain chainable.
8. Direct live-state mutation behavior is documented and tested, including the fact that it does not implicitly change last_update.
9. Domain-specific serializers remain responsible for domain schema versioning and deserialization.
10. README, MASTERPLAN, ROADMAP, and CHECKLIST reflect the selected contract.
11. No CI workflow or runtime dependency is added.
