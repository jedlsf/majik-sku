# MajikSKU Validation Hardening — Implementation Plan

## Tasks

- [x] Add an internal own-data-property reader that avoids getter invocation and catches descriptor trap errors.
- [x] Use safe descriptor reads for metadata, descriptions, photos, settings, and system settings.
- [x] Guard array checks and read photo length/items without direct property access.
- [x] Add tests for throwing metadata and nested-description accessors.
- [x] Add tests for throwing property-descriptor traps and revoked photo-array proxies.
- [x] Preserve existing validation code values and field paths.
- [x] Update roadmap, checklist, and README status.
- [ ] Run focused validation tests and the full npm run check locally.
- [ ] Inspect emitted declarations and verify package exports.

## Verification

Run from the repository root:

~~~powershell
npm test -- tests/unit/core/majik-sku-validation.test.ts
npm run typecheck
npm run check
~~~

These commands have not been run in the authoring environment. Keep verification open until the local run succeeds.
