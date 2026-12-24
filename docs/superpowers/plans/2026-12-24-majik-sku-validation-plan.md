# MajikSKU Validation Result Contract Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace MajikSKU boolean validation with immutable structured results, stable issue codes, subclass aggregation, and explicit throwing via `assertValid()`.

**Architecture:** Keep validation primitives together in `src/core/validation/validation.ts`; make the root collector return structured issues and expose non-throwing result methods. The constructor uses only the private base collector, while `assertValid()` is the explicit full subclass-aware assertion boundary.

**Tech Stack:** TypeScript ESM, Vitest, strict TypeScript compiler.

**Spec:** `docs/superpowers/specs/2026-12-24-majik-sku-validation-design.md`

## Global Constraints

- Keep all implementation under `src/core` and export through public facades.
- Preserve strict TypeScript settings; do not add explicit or inferred `any`.
- Keep MajikSKU money-neutral and retain `@thezelijah/majik-money` as the sole money abstraction for future monetary domains.
- Do not migrate downstream SDKs, design capability registration, or change serialization.
- Do not add CI or runtime dependencies.
- Preserve every current validation condition, issue field path, and message; add stable codes.

## Review Focus

- Empty or malformed root fields must produce the exact code and field path, not only a message.
- Invalid mutable state must be aggregatable without throwing until `assertValid()` is called.
- Multiple result composition must preserve base-first issue order and must not mutate source results.
- Subclass validation must aggregate with base validation, while base construction must not dispatch to subclass overrides.
- Public facades and emitted declaration types must expose results/codes without widening public values to `any`.

---

### Task 1: Structured validation result and error primitives

**Files:**
- Modify: `src/core/validation/validation.ts`
- Modify: `src/core/validation/index.ts`
- Test: `tests/unit/core/validation.test.ts`

**Interfaces:**
- Produces: `MajikSKUValidationIssue { readonly code: string; readonly field: string; readonly message: string }`.
- Produces: `MajikSKUValidationResult` with `valid`, readonly `issues`, and `static combine(...results)`.
- Produces: `MAJIK_SKU_VALIDATION_CODES` and `MajikSKUValidationCode`.
- Produces: `MajikSKUValidationError(result)` with readonly `result` and `issues`.

- [x] **Step 1: Write failing tests** for empty/valid results, defensive copying/freezing, result combination order, and error payload/message.
- [ ] **Step 2: Run the focused test** with `npm test -- tests/unit/core/validation.test.ts`; confirm failures are due to missing exports/behavior.
- [x] **Step 3: Implement the result, constants, and error** with no additional dependencies.
- [ ] **Step 4: Re-run the focused test** and confirm all assertions pass.
- [x] **Step 5: Commit** as `feat: add structured SKU validation result`.

### Task 2: Convert base validation and subclass API

**Files:**
- Modify: `src/core/majik-sku.ts`
- Modify: `src/majik-sku.ts`
- Modify: `tests/unit/core/majik-sku.test.ts`
- Create: `tests/unit/core/majik-sku-validation.test.ts`

**Interfaces:**
- Consumes: Task 1's `MajikSKUValidationResult`, `MajikSKUValidationIssue`, `MajikSKUValidationError`, and `MAJIK_SKU_VALIDATION_CODES`.
- Produces: `validateBase(): MajikSKUValidationResult`, `validateSelf(): MajikSKUValidationResult`, and `assertValid(): this`.

- [x] **Step 1: Update existing assertions** to expect result objects and remove calls to the old `throwError` parameter.
- [x] **Step 2: Add failing root tests** for each stable base code, complete error details from `assertValid()`, and a valid `assertValid()` returning the same instance.
- [x] **Step 3: Add failing subclass tests** for base-first aggregation and prove the constructor does not invoke an override.
- [ ] **Step 4: Run focused MajikSKU tests** and confirm the new API failures are expected.
- [x] **Step 5: Implement the collector and methods**; map all existing validation branches one-to-one to the constants in the spec.
- [ ] **Step 6: Re-run focused tests** and confirm they pass.
- [x] **Step 7: Commit** as `feat: compose base and subclass SKU validation`.

### Task 3: Public types, docs, and project tracking

**Files:**
- Modify: `src/majik-sku.ts`
- Modify: `tests/types/majik-sku.types.ts`
- Modify: `README.md`
- Modify: `MASTERPLAN.md`
- Modify: `ROADMAP.md`
- Modify: `CHECKLIST.md`

**Interfaces:**
- Consumes: Task 1 and 2 public validation contracts.
- Produces: public facade exports for the validation constants, code type, issue type, result class, and error class.

- [x] **Step 1: Add compile-time assertions** for result-returning methods, code literal types, subclass overrides, and `assertValid(): this`.
- [ ] **Step 2: Run TypeScript typecheck** and resolve contract errors.
- [x] **Step 3: Update README and masterplan** to explain the structured validation workflow and subclass pattern.
- [x] **Step 4: Update roadmap and checklist**: record PR #3 as merged, complete the validation-code/result/subclass-aggregation work included in this phase, and retain unverified release checks as open.
- [ ] **Step 5: Run the full `npm run check`**, inspect declaration output, and verify the root and focused public exports.
- [x] **Step 6: Commit** as `docs: document structured SKU validation contract`.

## Verification

Run from the repository root:

~~~bash
npm run typecheck
npm test
npm run build
npm run check
~~~

All four commands must exit successfully before the PR can be described as passing. Inspect generated `dist/**/*.d.ts` for the exported validation types and absence of `any`. If local dependency installation is unavailable, report the verification gap accurately and do not claim a pass.

## Completion Criteria

- Every base validation branch emits its exact stable code and current field/message.
- Results and issue collections cannot be mutated after construction.
- Combining results preserves the supplied order and never mutates inputs.
- `validateBase()` and `validateSelf()` return result objects; `assertValid()` returns `this` or throws a structured error.
- Subclass overrides can aggregate base and domain issues without constructor-time virtual dispatch.
- README, masterplan, roadmap, and checklist match the shipped API.
- No downstream SDK, CI, serialization, capability, or money API changes.


## Execution note

The focused and full Vitest/typecheck/build commands could not be executed in the authoring environment: the repository could not be cloned because GitHub DNS resolution failed, and Vitest is not installed in the runtime. The validation primitive was independently compiled with the available global TypeScript compiler and exercised with Node assertions; the full repository verification checkboxes above remain intentionally open.
