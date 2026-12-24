# MajikSKU — Roadmap

This roadmap separates the reusable domain foundation from optional capabilities and downstream migrations. PRs #1–#8 are merged; PR #9 completes the ready-to-use public SKU facade before downstream domain subclasses.

## Phase 0 — Repository foundation (merged)

- Initialize the package and public entry points.
- Establish the approved folder structure.
- Add generic contracts and the abstract root scaffold.
- Add shared utilities.
- Add strict TypeScript and Vitest configurations.
- Add the masterplan, checklist, README, design, implementation plan, and PR template.
- No CI workflows.

## Phase 1 — Core contract hardening

**Merged in PR #2:**
- Establish shared validation, hostile-input-safe utility guards, and generic typing.

**Merged in PR #3:**
- Add baseSchemaVersion 1 and expose MAJIK_SKU_BASE_SCHEMA_VERSION.
- Define the live mutable metadata/settings contract and readonly base projection.
- Keep nested domain values reference-preserving and leave subclass serialization/deserialization domain-owned.
- Add runtime and compile-time coverage for the serialization/mutation boundary.

**Merged in PR #4:**
- Define stable, namespaced validation issue codes.
- Add immutable validation results and ordered result aggregation.
- Replace boolean validation with result-returning validateBase() / validateSelf().
- Add explicit assertValid() and structured error payloads.
- Preserve constructor safety by validating base fields without virtual dispatch.

**Added in PR #5:**
- Define stable capability identifiers while preserving the original config generic.
- Add a standalone typed registry for optional runtime capability registration.
- Define duplicate-key, lookup, removal, insertion-order, and snapshot semantics.
- Keep capability ownership, state, validation, lifecycle, and serialization in concrete domains.

**Merged in PR #6:**
- Make setPhotos() reject sparse/non-string entries consistently with constructor validation.
- Preserve the existing photo array when setter validation fails.

**Merged in PR #7:**
- Read plain-record fields through own data descriptors instead of invoking getters.
- Convert throwing property-descriptor traps and revoked photo-array proxies into structured validation issues.

**User-confirmed verification after PR #6:**
- Focused MajikSKU tests pass.
- npm run typecheck, npm test, npm run build, and npm run check pass.

**Added in PR #8:**
- Add a dedicated `./capabilities` package subpath backed by a root-level source facade.
- Preserve root-package exports while testing the dedicated capability import contract.
- Keep internal `src/core` modules out of the public package export map.

**Still open before Phase 1 can close:**
- Run the build and inspect emitted declarations for accidental any.
- Verify package subpath resolution from a packed/installed package.
- Confirm a clean dependency installation and lockfile reproducibility.

**Public facade completion — current work (PR #9):**
- Add a concrete `MajikSKURecord` and short `SKU` class alias for direct use without a subclass.
- Add `createMajikSKU()` / `createSKU()` factory entry points with caller-owned IDs and safe defaults.
- Add fluent, validation-backed bulk updates for common fields, metadata and settings.
- Add focused metadata/settings update helpers, restriction management, and `touch()`.
- Add `toJSON()` / `serialize()` on top of the versioned base projection, with subclass override support.
- Document universal SKU domain coverage and capability boundaries before beginning consumer subclasses.

## Phase 2 — MajikProduct integration

- Write the product migration design.
- Extend MajikSKU with product metadata/settings without adding universal inventory or pricing behavior.
- Keep inventory, SRP, COGS, and finance behavior in product domain/capabilities.
- Decide how product-specific serialized data is preserved or versioned.
- Add regression and type compatibility tests.
- Use fixed typed properties where capability composition is static; use the registry only where runtime registration is required.

## Phase 3 — MajikService integration

- Write the service migration design.
- Extend MajikSKU with service metadata/settings.
- Keep rates, COS, capacity, and service finance domain-specific.
- Add regression and type compatibility tests.

## Phase 4 — MajikSubscription integration

- Write the subscription migration design.
- Extend MajikSKU with subscription metadata/settings.
- Keep billing cycles, trials, recurring calculations, MRR/ARR, COS, and finance domain-specific.
- Add regression and type compatibility tests.

## Phase 5 — Shared capability families

Prioritize capabilities with multiple real consumers and genuinely shared invariants:
pricing, inventory, costs, finance, cashflow/runway, capacity/supply, ticketing/admission, tracking/entitlements, and workflows.

Every capability stays independently testable and must not force unrelated SKU domains to implement it. Use MajikMoney from @thezelijah/majik-money for every money-bearing API; keep the abstract identity root money-neutral.

## Phase 6 — Ecosystem adoption

- Document subclass and capability authoring.
- Publish migration examples.
- Establish semantic-versioning and compatibility policy.
- Add downstream SDK integration examples.
- Decide whether each capability belongs in this package or a separate package.

## Release criteria

A stable 1.0 requires successful manual verification, complete core tests, reviewed public declarations, migration coverage for the three initial consumers, and documented serialization/versioning policy.
