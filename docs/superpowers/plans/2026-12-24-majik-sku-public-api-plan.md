# MajikSKU Public API and Package Exports — Implementation Plan

## Tasks

- [x] Add src/capabilities.ts as a focused public source facade.
- [x] Add the ./capabilities package export mapped to generated JS and declaration files.
- [x] Re-export the capability facade from src/index.ts without removing root import compatibility.
- [x] Add compile-time tests for root and capability entry points.
- [x] Assert exact closed-union lookup result types and non-any lookup inference.
- [x] Preserve the original one-parameter capability config generic.
- [x] Document the public import path and keep src/core private.
- [ ] Run npm run typecheck and npm run build locally.
- [ ] Inspect generated dist/capabilities.d.ts and package root declarations.
- [ ] Verify the subpath works from an installed or packed package.

## Verification

Run from the repository root:

~~~powershell
npm run typecheck
npm run build
npm pack --dry-run
npm run check
~~~

The commands above have not been run in the authoring environment. Keep declaration and package-resolution checks open until verified locally.
