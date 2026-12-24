# MajikSKU Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Establish a reusable, strict, generic SKU-domain foundation that concrete Majik catalog SDKs can extend without inheriting unrelated business logic.

**Architecture:** Use a generic abstract MajikSKU<TMetadata, TSettings, TId> for identity, shared metadata, settings, lifecycle, base validation, and base serialization. Keep pricing, inventory, finance, cashflow, billing, ticketing, and workflow behavior as independent capabilities or child-class responsibilities.

**Tech Stack:** TypeScript 7.1.x, Node.js >=22.12.0, Vitest 5.1.x, ESM, npm.

**Spec:** docs/superpowers/specs/2026-12-24-majik-sku-design.md

## Global Constraints

- All core implementation belongs under src/core.
- Shared helpers belong under src/core/utils.
- Public facades are src/index.ts and src/majik-sku.ts.
- Strict TypeScript is mandatory; explicit and inferred any are prohibited.
- Metadata is generic and preserves subclass extensions.
- IDs are supplied by concrete domains; the root does not generate IDs.
- The base class must not depend on MajikMoney or domain SDKs.
- Domain-specific engines remain outside the abstract root.
- Vitest owns unit tests; TypeScript owns compile-time assertions.
- Do not add CI in this scope.

## Review Focus

- Subclass metadata/settings extensions remain accessible after construction and serialization.
- Literal status/visibility unions and branded IDs must not widen to string.
- Optional metadata is removed rather than assigned undefined under exactOptionalPropertyTypes.
- Parseable but non-canonical timestamps are rejected consistently.
- Subclasses can extend validation/serialization without losing concrete types.

## File Structure

- src/core/contracts/: shared metadata, settings, initialization, serialization, capability contracts.
- src/core/types/: nominal type helpers and SKU identifier types.
- src/core/metadata/: reusable descriptive metadata contracts.
- src/core/settings/: shared settings exports.
- src/core/validation/: validation issue and aggregate error types.
- src/core/serialization/: shared JSON contract exports.
- src/core/capabilities/: capability composition contracts, not business engines.
- src/core/utils/: pure string, date, object, and validation helpers.
- src/core/majik-sku.ts: abstract root implementation.
- src/core/index.ts: internal core barrel.
- src/majik-sku.ts: focused public facade.
- src/index.ts: package root facade.
- tests/unit/: runtime tests.
- tests/types/: compile-time type contract checks.

## Tasks

### Task 1: Establish shared generic contracts

**Files:** src/core/contracts/majik-sku-metadata.ts, majik-sku-settings.ts, majik-sku-init.ts, majik-sku-serialization.ts, majik-sku-capability.ts, index.ts; tests/types/majik-sku.types.ts.

**Interfaces:** Produces MajikSKUBaseMetadata<TType>, MajikSKUSettings<TStatus, TVisibility>, MajikSKUInit<TMetadata, TSettings, TId>, and MajikSKUBaseJSON<TMetadata, TSettings, TId>.

- [ ] Write compile-time assertions proving extended metadata and literal status/visibility/ID types remain available.
- [ ] Run npm run typecheck and confirm expected-error assertions are consumed.
- [ ] Export only named contract types from src/core/contracts/index.ts.

### Task 2: Implement shared pure utilities

**Files:** src/core/utils/strings.ts, slug.ts, dates.ts, objects.ts, index.ts; tests/unit/core/utils/slug.test.ts.

**Interfaces:** assertNonEmptyString(value: string, fieldName: string): string, isNonEmptyString(value: unknown): value is string, slugify(value: string): string, isValidISODateString(value: string): boolean, isPlainRecord(value: unknown): value is Record<string, unknown>.

- [ ] Test slug normalization, punctuation, non-Latin text, and invalid empty input.
- [ ] Test date canonicalization and plain-record narrowing.
- [ ] Run npm test and npm run typecheck.
- [ ] Keep helpers pure and free of domain-specific imports.

### Task 3: Implement the abstract root and common mutations

**Files:** src/core/majik-sku.ts; tests/unit/core/majik-sku.test.ts.

**Interfaces:** abstract class MajikSKU<TMetadata extends MajikSKUBaseMetadata, TSettings extends MajikSKUSettings, TId extends string>. Required methods: setName, setCategory, setSKU, setType, setDescription, setDescriptionText, setDescriptionHTML, setDescriptionSEO, setPhotos, setStatus, setVisibility, setRestricted, setRestrictedUntil.

- [ ] Test constructor validation and default slug generation.
- [ ] Test all common setters, chaining, and child metadata/settings preservation.
- [ ] Test optional SKU/SEO removal and restriction updates.
- [ ] Test timestamps using Vitest fake timers.
- [ ] Run focused unit tests and npm run typecheck.

### Task 4: Add base validation and serialization contracts

**Files:** src/core/validation/validation.ts, src/core/serialization/index.ts, src/core/majik-sku.ts; tests/unit/core/majik-sku.test.ts.

**Interfaces:** MajikSKUValidationIssue, MajikSKUValidationError, validateBase(throwError?: boolean): boolean, validateSelf(throwError?: boolean): boolean, toBaseJSON(): MajikSKUBaseJSON<TMetadata, TSettings, TId>.

- [ ] Test valid/invalid base state and aggregate validation details.
- [ ] Test __type and __object: "json" discriminators and shared payload fields.
- [ ] Confirm subclasses can append fields without base-class money/domain assumptions.
- [ ] Run npm test and npm run typecheck.

### Task 5: Finalize package facades and build configuration

**Files:** src/core/index.ts, src/majik-sku.ts, src/index.ts, package.json, tsconfig.json, tsconfig.build.json, vitest.config.ts.

- [ ] Test root and focused facade imports.
- [ ] Ensure consumers do not need internal deep imports.
- [ ] Run npm run typecheck, npm test, and npm run build.

### Task 6: Document extension boundaries and readiness

**Files:** README.md, MASTERPLAN.md, CHECKLIST.md, ROADMAP.md, docs/superpowers/specs/2026-12-24-majik-sku-design.md, this plan, .github/pull_request_template.md.

- [ ] Cross-check documented folder structure against the repository tree.
- [ ] Confirm capabilities are extension points rather than engines implemented by the root.
- [ ] Confirm setup/test/typecheck/build commands agree with package scripts.
- [ ] Confirm no workflow or CI configuration was added.

## Completion Criteria

- The approved specification and plan are present and internally consistent.
- The base class and public facades compile with strict generic types.
- Runtime tests and type assertions cover the base contract.
- The package build emits declaration files and ESM JavaScript.
- No business engine has leaked into the root class.
- No CI workflow has been added.
