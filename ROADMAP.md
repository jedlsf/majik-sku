# MajikSKU — Roadmap

This roadmap separates the reusable domain foundation from optional capabilities and downstream migrations. Phase 0 and the initial Phase 1 hardening work are merged; Phase 1 remains open for its final contract and release checks.

## Phase 0 — Repository foundation (merged)

- Initialize package and public entry points.
- Establish approved folder structure.
- Add generic contracts and abstract root scaffold.
- Add shared utilities.
- Add strict TypeScript and Vitest configurations.
- Add masterplan, checklist, README, design, implementation plan, and PR template.
- No CI workflows.

## Phase 1 — Core contract hardening

**Merged:** PR #2 establishes shared validation, hostile-input-safe utility guards, and generic typing.

**Implemented in this phase's serialization work:**
- Add baseSchemaVersion 1 and expose MAJIK_SKU_BASE_SCHEMA_VERSION.
- Define the live mutable metadata/settings contract and readonly base projection.
- Keep nested domain values reference-preserving and leave subclass serialization/deserialization domain-owned.
- Add runtime and compile-time coverage for the serialization/mutation boundary.

**Still open before Phase 1 can close:**
- Define stable validation issue codes.
- Ensure emitted declarations expose no any.
- Confirm ESM exports and package build using the configured toolchain.
- Complete clean dependency installation and the full npm run check locally.

## Phase 2 — MajikProduct integration

- Write migration design.
- Extend MajikSKU with product metadata/settings.
- Keep inventory, SRP, COGS, and finance behavior in product domain/capabilities.
- Preserve or deliberately version serialized data.
- Add regression and type compatibility tests.

## Phase 3 — MajikService integration

- Write migration design.
- Extend MajikSKU with service metadata/settings.
- Keep rates, COS, capacity, and service finance domain-specific.
- Add regression and type compatibility tests.

## Phase 4 — MajikSubscription integration

- Write migration design.
- Extend MajikSKU with subscription metadata/settings.
- Keep billing cycles, trials, recurring calculations, MRR/ARR, COS, and finance domain-specific.
- Add regression and type compatibility tests.

## Phase 5 — Shared capability contracts

Prioritize capabilities with multiple real consumers and genuinely shared invariants:
pricing, inventory, costs, finance, cashflow/runway, capacity/supply, ticketing/admission, tracking/entitlements, and workflows.

Every capability stays independently testable and must not force unrelated SKU domains to implement it.

## Phase 6 — Ecosystem adoption

- Document subclass authoring.
- Publish migration examples.
- Establish semantic-versioning and compatibility policy.
- Add downstream SDK integration examples.
- Decide whether each capability belongs in this package or a separate package.

## Release criteria

A stable 1.0 requires successful manual verification, complete core tests, reviewed public declarations, migration coverage for the three initial consumers, and documented serialization/versioning policy.
