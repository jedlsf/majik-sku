# MajikSKU Base Serialization and Mutability Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (-) syntax for tracking.

**Goal:** Add a versioned, readonly base JSON projection while preserving the existing mutable live SKU state.

**Architecture:** The shared base JSON contract gains a literal base schema version and a recursive readonly type. toBaseJSON() creates and freezes a new outer object but deliberately retains its metadata/settings references; concrete domains continue to own their own serialization and deserialization.

**Tech Stack:** TypeScript (strict, exact optional properties), Vitest, GitHub API branch workflow.

**Spec:** docs/superpowers/specs/2026-12-24-majik-sku-serialization-design.md

## Global Constraints

- All core implementation remains under src/core.
- Public exports flow through src/index.ts and src/majik-sku.ts.
- Do not add explicit or inferred any.
- Preserve generic metadata, settings, and branded ID types.
- Keep the abstract MajikSKU root money-neutral.
- Every future money-bearing field and calculation uses @thezelijah/majik-money.
- No new runtime dependencies.
- Do not add or modify CI workflows.
- Keep domain-specific parsing and serialization in concrete subclasses.

## Review Focus

- Consumers may construct base JSON objects directly; require the new literal version marker in the type.
- Projected nested values must not become mutable through the TypeScript API; cover nested metadata and settings with @ts-expect-error.
- The frozen projection must not freeze the live instance's metadata/settings; assert that only the outer object is frozen.
- Metadata/settings identity must remain shared; tests must catch accidental cloning or transformation.
- Direct live-state mutation must remain possible and must not be misrepresented as automatically timestamped or validated.

---

### Task 1: Version and harden the base JSON projection

**Files:**
- Modify: src/core/contracts/majik-sku-serialization.ts
- Modify: src/core/contracts/index.ts
- Modify: src/core/majik-sku.ts
- Modify: src/majik-sku.ts
- Modify: tests/unit/core/majik-sku.test.ts
- Modify: tests/types/majik-sku.types.ts

**Interfaces:**
- Export MAJIK_SKU_BASE_SCHEMA_VERSION = 1 from the serialization contract and public facades.
- Add baseSchemaVersion: typeof MAJIK_SKU_BASE_SCHEMA_VERSION to MajikSKUBaseJSON.
- Define a recursive DeepReadonly<T> type for the metadata/settings projection.
- toBaseJSON(): MajikSKUBaseJSON<TMetadata, TSettings, TId> returns a frozen outer projection whose metadata/settings references are unchanged.

- [x] Add a runtime test asserting the version marker, fresh outer object, frozen outer object, and unchanged metadata/settings references.
- [x] Run the focused test and observe the expected failure before implementation (2/2 runtime checks failed for the missing version marker and missing freeze).
- [x] Add runtime tests proving live metadata/settings remain mutable and the nested live objects are not frozen by serialization.
- [x] Add type assertions proving top-level fields and nested metadata/settings fields on the projection are readonly.
- [x] Implement the public constant, readonly contract, recursive readonly projection type, and frozen outer result.
- [x] Run focused runtime tests and TypeScript typecheck in the reconstructed sandbox mirror (Node 22.16.0; TypeScript 5.8.3; 3/3 targeted runtime tests and the type fixture passed). The repository's configured Vitest/TypeScript 7.1.2 toolchain remains unrun.

### Task 2: Document the serialization and mutation contract

**Files:**
- Modify: README.md
- Modify: MASTERPLAN.md
- Modify: ROADMAP.md
- Modify: CHECKLIST.md
- Modify: docs/superpowers/specs/2026-12-24-majik-sku-design.md
- Create: docs/superpowers/specs/2026-12-24-majik-sku-serialization-design.md
- Create: docs/superpowers/plans/2026-12-24-majik-sku-serialization-plan.md

**Interfaces:**
- Documentation must use the exact baseSchemaVersion and MAJIK_SKU_BASE_SCHEMA_VERSION names.
- README explains the live-mutable versus projected-readonly distinction.
- ROADMAP and CHECKLIST mark only work included and verified by this phase.

- [x] Document the base schema version and subclass-owned schema evolution/deserialization policy.
- [x] Document the shallow-reference behavior and direct-mutation timestamp/validation caveat.
- [x] Update ROADMAP.md and CHECKLIST.md to show completed serialization/mutability work and retain unfinished Phase 1 items as open.
- [x] Run a documentation consistency review and confirm no CI or dependency changes. The branch diff changes no package manifest/lockfile or workflow files.

## Final verification

- [ ] Run npm run typecheck.
- [ ] Run npm test.
- [ ] Run npm run build.
- [ ] Run npm run check.
- [x] Review generated declarations in the reconstructed mirror: no any found; root/focused declarations expose MAJIK_SKU_BASE_SCHEMA_VERSION and the literal baseSchemaVersion type.
- [x] Inspect the complete GitHub compare diff and repository tree; no CI workflow or runtime dependency was added.
- [ ] Mark this plan's tasks complete only after the relevant verification is observed.
