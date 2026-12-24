# MajikSKU Core Contract Hardening — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Harden the shared SKU contract so runtime validation, utility behavior, and generic type guarantees are consistent and safe for downstream Majik SDKs.

**Architecture:** Keep common identity and metadata validation in the abstract root, extract validation checks into a single non-overridable collector, and keep domain behavior composable. Harden pure utilities independently. Money remains a domain capability concern and every monetary value uses MajikMoney from @thezelijah/majik-money.

**Tech Stack:** TypeScript, Node.js >=22.12.0, Vitest, ESM, npm, @thezelijah/majik-money ^2.2.0.

**Spec:** docs/superpowers/specs/2026-12-24-majik-sku-design.md

## Global Constraints

- All core implementation belongs under src/core.
- Shared helpers belong under src/core/utils.
- Public facades are src/index.ts and src/majik-sku.ts.
- Explicit and inferred any are prohibited.
- Metadata, settings, and identifier generics preserve subclass types.
- Base validation must not call overridable subclass methods from the base constructor.
- The abstract root remains free of product/service/subscription business fields.
- Any money-related model, capability, calculation, or field must use MajikMoney from @thezelijah/majik-money; do not introduce a custom money type, floating-point amount, or raw numeric monetary field.
- Keep MajikSKU itself money-neutral: it must not require every SKU to have a price or balance.
- No new runtime dependency is needed; @thezelijah/majik-money is already installed in the package.
- Do not add CI workflows.

## Review Focus

- Optional metadata is present but malformed: validation must report it instead of silently accepting it.
- A system restriction object exists with malformed fields: validation must catch it without losing subclass settings.
- A revoked Proxy is passed to a plain-record guard: the guard must return false rather than throw.
- Non-string input reaches an ISO-date type guard at runtime: it must return false rather than coerce.
- A subclass uses a branded ID and extended metadata/settings: the compiler must retain those types through common setters and base serialization.

---

## File Structure

- src/core/majik-sku.ts: centralize base validation and constructor invariants.
- src/core/validation/validation.ts: retain structured validation issues and error reporting.
- src/core/utils/dates.ts: unknown-safe canonical timestamp guard.
- src/core/utils/objects.ts: exception-safe plain-record guard.
- tests/unit/core/majik-sku.test.ts: base metadata/settings validation.
- tests/unit/core/utils/date.test.ts: date edge cases.
- tests/unit/core/utils/objects.test.ts: plain-record and copy behavior.
- tests/types/majik-sku.types.ts: branded ID and fluent subtype assertions.
- MASTERPLAN.md, README.md, ROADMAP.md, CHECKLIST.md, and the design specification: document the MajikMoney standard and phase status.

## Tasks

### Task 1: Centralize and complete base validation

**Files:**
- Modify: src/core/majik-sku.ts
- Modify: tests/unit/core/majik-sku.test.ts

**Interfaces:**
- Produces a private collectBaseValidationIssues(): MajikSKUValidationIssue[].
- validateBase(throwError?: boolean): boolean and validateSelf(throwError?: boolean): boolean remain public.
- The constructor validates using the private collector, not a virtual method.

- [ ] Add tests proving empty optional SKU, empty optional HTML/SEO, malformed photos, invalid status/visibility, and malformed system restriction values are rejected by construction or reported by validateBase.
- [ ] Run the focused test and observe the expected failures before implementation.
- [ ] Implement one collector for required and optional base invariants; use it in both construction and validateBase.
- [ ] Keep validation independent of subclass-only fields and preserve subclass-specific settings.
- [ ] Run the focused test and then the complete unit test suite.

### Task 2: Harden shared runtime guards

**Files:**
- Modify: src/core/utils/dates.ts
- Modify: src/core/utils/objects.ts
- Create: tests/unit/core/utils/date.test.ts
- Create: tests/unit/core/utils/objects.test.ts

**Interfaces:**
- isValidISODateString(value: unknown): boolean
- isPlainRecord(value: unknown): value is Record<string, unknown>
- copyRecord<TRecord extends Record<string, unknown>>(value: TRecord): TRecord remains a shallow typed copy.

- [ ] Test canonical UTC timestamp acceptance and non-canonical, invalid, and non-string rejection.
- [ ] Test plain objects and null-prototype records as accepted; arrays, null, primitives, class instances, and revoked Proxies as rejected.
- [ ] Test copyRecord returns a distinct shallow copy and does not mutate the source.
- [ ] Run each focused test and observe expected failures before changing the guards.
- [ ] Implement the smallest changes, then run all utility and base tests.

### Task 3: Strengthen compile-time type guarantees

**Files:**
- Modify: tests/types/majik-sku.types.ts

- [ ] Add a branded SKU ID fixture using the exported Brand type.
- [ ] Add a concrete subclass fixture and prove chained common setters retain the concrete subclass type.
- [ ] Prove metadata extensions and settings extensions remain accessible.
- [ ] Prove invalid status, visibility, and ID assignments fail at compile time.
- [ ] Run npm run typecheck and confirm all @ts-expect-error annotations are consumed.

### Task 4: Establish the MajikMoney standard in project documentation

**Files:**
- Modify: MASTERPLAN.md
- Modify: README.md
- Modify: ROADMAP.md
- Modify: CHECKLIST.md
- Modify: docs/superpowers/specs/2026-12-24-majik-sku-design.md

- [ ] State that @thezelijah/majik-money is the sole money abstraction for monetary fields, calculations, pricing, costs, finance, cashflow, and runway capabilities.
- [ ] State that money-bearing fields use MajikMoney, never number, floating-point values, raw strings, or custom money classes.
- [ ] Clarify that the base MajikSKU class remains money-neutral and does not impose a price/balance on every SKU.
- [ ] Reconcile README dependency wording with the already installed package dependency.
- [ ] Mark Phase 0 as merged and Phase 1 as the current hardening phase.

### Task 5: Final verification and PR preparation

**Files:**
- Review all changed source, tests, docs, and package metadata.

- [ ] Run npm run typecheck.
- [ ] Run npm test.
- [ ] Run npm run build.
- [ ] Run npm run check.
- [ ] Inspect emitted declaration files for accidental any and verify package public exports.
- [ ] Confirm no workflow or CI configuration was added.
- [ ] Update CHECKLIST.md only for work actually completed and verified.

## Completion Criteria

- Construction and base validation enforce the same complete base contract.
- Optional metadata and system restrictions are validated.
- Utility type guards safely reject malformed and hostile values.
- Generic metadata, settings, branded IDs, and fluent subtype return types remain preserved.
- Money-related APIs consistently use MajikMoney; the shared root remains money-neutral.
- Typecheck, Vitest, and package build pass before merge.
- No CI workflow has been added.
