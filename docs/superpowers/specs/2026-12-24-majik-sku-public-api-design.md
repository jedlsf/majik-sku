# MajikSKU Public API and Package Exports — Design

**Date:** 2026-12-24  
**Status:** Approved for implementation  
**Scope:** Dedicated public capabilities package entry point

## Problem

The package root exports MajikSKU and optional capability APIs. The focused \`./majik-sku\` entry point exports the root class and common validation/contract types. The capability registry is a cohesive module but has no dedicated package subpath, so consumers that want only capability composition must import from the package root.

## Decision

Add \`@thezelijah/majik-sku/capabilities\` as a public package subpath.

- Add \`src/capabilities.ts\` as its source facade.
- Map the package export to \`dist/capabilities.js\` and \`dist/capabilities.d.ts\`.
- Re-export the capability facade from the package root to preserve existing imports.
- Keep \`src/core\` paths private and avoid exposing implementation-level paths.
- Add compile-time API tests for root and capability imports, closed-union lookup, generic compatibility, and non-any lookup types.

## Compatibility

The existing root import path remains supported. The existing \`./majik-sku\` focused entry point is unchanged. This adds a package subpath without changing runtime behavior or core contracts.

## Non-goals

- Add more public subpaths for utilities, serialization, or validation.
- Add CommonJS output or change the ESM-first package format.
- Add runtime dependencies, CI, or test scripts.
- Claim generated declaration inspection is complete before a local build.

## Acceptance criteria

1. The root package import continues to export MajikSKU and capability APIs.
2. The new \`./capabilities\` subpath exports the registry and descriptor types.
3. The package export map points only to generated public facades.
4. Type tests prove exact lookup types and reject unknown keys.
5. Type tests prove the original one-parameter capability config generic remains valid.
6. The existing \`./majik-sku\` subpath remains unchanged.
7. No internal \`src/core\` path becomes a package export.
