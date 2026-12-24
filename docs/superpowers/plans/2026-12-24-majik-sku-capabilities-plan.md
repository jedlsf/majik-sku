# MajikSKU Capability Registry Implementation Plan

**Goal:** Implement a small, typed capability registry for concrete SKU domains that need optional runtime composition.

**Design:** See [Capability Composition Design](../specs/2026-12-24-majik-sku-capability-composition.md).

## Constraints

- Keep the capability registry standalone under src/core/capabilities.
- Do not add registry state or methods to MajikSKU.
- Preserve TConfig as the first MajikSKUCapability generic parameter.
- Use TKey as an optional second generic parameter.
- Keep all public APIs free of any.
- Do not add runtime dependencies, capability families, CI, or money-specific behavior.
- Preserve capability references; do not clone/freeze capability instances.

## Tasks

### 1. Capability descriptor and typed registry

- [x] Extend MajikSKUCapability with an optional literal key generic.
- [x] Add MajikSKUCapabilityForKey for closed-union lookup.
- [x] Implement register(), get(), has(), unregister(), list(), clear(), and size.
- [x] Reject empty/untrimmed keys and duplicate registrations.
- [x] Preserve insertion order and return a frozen list snapshot.

### 2. Public API and tests

- [x] Export the registry and types through public facades.
- [x] Add runtime tests for registration, invalid/duplicate keys, removal, snapshots, and clearing.
- [x] Add compile-time tests for closed-union lookup and rejected unknown keys.
- [ ] Run focused capability tests and TypeScript typecheck locally.
- [ ] Inspect emitted declaration files for accidental any.

### 3. Documentation and tracking

- [x] Document fixed composition versus optional runtime registration.
- [x] Clarify that MajikSKU does not own a registry.
- [x] Document ownership, key uniqueness, duplicate handling, snapshot, and serialization boundaries.
- [x] Update README, masterplan, roadmap, and checklist.

## Verification

Run from the repository root:

~~~bash
npm test -- tests/unit/core/capabilities.test.ts
npm run typecheck
npm run build
npm run check
~~~

The commands above have not been run in the authoring environment. Keep the verification checkboxes open until they pass in a dependency-capable local checkout; do not infer success from the branch or pull request being created.
