# MajikSKU — Engineering Checklist

Items are checked only after implementation and verification are complete.

## Repository initialization

- [x] Create initial repository commit and feature branch.
- [x] Establish src/index.ts and src/majik-sku.ts public facades.
- [x] Add the src/capabilities.ts public facade and ./capabilities package subpath.
- [x] Preserve root-package capability exports while adding a focused capabilities entry point.
- [x] Place core implementation under src/core.
- [x] Establish src/core/utils for shared helpers.
- [x] Add README, masterplan, roadmap, design, plan, and PR template.
- [x] Add strict TypeScript configuration.
- [x] Add Vitest configuration and initial unit tests.
- [ ] Run clean dependency install and generate lockfile.
- [x] Run npm run check locally.
- [x] Review and merge foundation scaffold PR.

## Money standard

- [x] Use @thezelijah/majik-money as the sole money abstraction.
- [x] Keep the abstract MajikSKU root free of mandatory price/balance fields.
- [ ] Use MajikMoney in all future pricing, costs, finance, cashflow, and runway APIs.

## Contracts and types

- [x] Define generic metadata contract.
- [x] Define generic settings contract.
- [x] Define initialization and base JSON contracts.
- [x] Add branded ID helper.
- [x] Review mutable versus readonly metadata for stable API.
- [x] Define capability composition/registration semantics.
- [x] Verify stable, namespaced validation error codes with the new validation tests.
- [x] Define the versioned shared base serialization contract (baseSchemaVersion 1).

## Public SKU facade

- [ ] Add a concrete, domain-neutral MajikSKURecord for direct use without subclassing.
- [ ] Add SKU and createSKU aliases alongside the explicit MajikSKU names.
- [ ] Provide a compact factory with caller-owned IDs and documented defaults.
- [ ] Add typed bulk update, metadata update, and settings update operations.
- [ ] Validate updates before commit and roll back invalid changes.
- [ ] Add restriction management and an explicit timestamp touch method.
- [ ] Support JSON.stringify(), toJSON(), and serialize() with subclass extension points.
- [ ] Verify public facade runtime and type contracts locally.

## Capability composition

- [x] Add the optional standalone key-based capability registry.
- [x] Preserve capability config generic compatibility and support literal key types.
- [x] Define duplicate-key rejection, explicit removal, insertion order, and frozen list snapshots.
- [x] Keep registry ownership and capability lifecycle outside the abstract MajikSKU root.
- [x] Add runtime and compile-time registry coverage.
- [x] Run capability registry tests and type checks locally.

## Core behavior

- [x] Implement abstract MajikSKU root.
- [x] Implement common getters and metadata setters.
- [x] Implement settings and restriction setters.
- [x] Implement base validation and JSON projection.
- [x] Verify setPhotos() rejects sparse arrays and preserves existing state after invalid input.
- [x] Verify immutable structured results from base and subclass validation entry points.
- [x] Verify explicit assertValid() and structured MajikSKUValidationError results.
- [x] Verify base construction remains free of subclass validation dispatch.
- [x] Add full validation and optional metadata edge-case tests.
- [ ] Add subclass serialization round-trip tests (concrete parsers and domain schemas are still future work).
- [x] Add versioned base projection and readonly/reference-sharing tests.
- [x] Decide mutation safety and readonly-view policy.
- [ ] Add clock injection only if deterministic timestamp behavior requires it.

## Type safety and tests

- [x] Enable strict mode and noImplicitAny.
- [x] Enable noUncheckedIndexedAccess and exactOptionalPropertyTypes.
- [x] Add generic preservation type fixture.
- [x] Add base-class unit tests.
- [x] Run structured validation result, error, and subclass aggregation tests.
- [x] Add slug utility tests.
- [x] Add date and plain-record guard tests.
- [ ] Verify no public declaration contains any.
- [ ] Verify public validation declarations and stable code literals.
- [ ] Verify emitted declarations and runtime resolution for the ./capabilities package subpath.
- [x] Run npm run typecheck.
- [x] Run npm test.
- [x] Run npm run build.

## Downstream adoption

- [ ] Confirm the generic public facade is usable before starting domain subclasses.
- [ ] Design and migrate MajikProduct; preserve ID, stock, COGS, pricing, finance.
- [ ] Design and migrate MajikService; preserve ID, COS, capacity, rate, finance.
- [ ] Design and migrate MajikSubscription; preserve ID, billing cycle, trial, MRR/ARR, COS, finance.
- [ ] Add cross-SDK compatibility tests and migration documentation.

## Capability roadmap

- [ ] Pricing and price-book contracts.
- [ ] Inventory and stock capabilities.
- [ ] Cost/COGS/COS capabilities.
- [ ] Finance and revenue modeling.
- [ ] Cashflow and runway modeling.
- [ ] Capacity and supply planning.
- [ ] Ticketing and admission management.
- [ ] Product/service/subscription tracking.
- [ ] Workflow and lifecycle orchestration.
