# MajikSKU Usable Public Facade — Implementation Plan

## Source and contracts
- [x] Add the generic `MajikSKUUpdate` patch contract.
- [x] Add compact `CreateMajikSKUInput` factory input contract.
- [x] Add concrete `MajikSKURecord` for use without subclassing.
- [x] Add `createMajikSKU()` factory with caller-owned ID and documented defaults.
- [x] Export short `SKU` and `createSKU()` aliases from the focused facade.
- [x] Preserve the abstract root and original generic order.

## Common operations
- [x] Add safe, shallow-merge `update()`.
- [x] Add focused `updateMetadata()` and `updateSettings()`.
- [x] Validate candidates through `validateSelf()` and roll back failed updates.
- [x] Reject accessor-backed or unreadable patch properties without invoking getters.
- [x] Add `restrict()`, `unrestrict()` and `touch()`.
- [x] Add `toJSON()` and overridable `serialize()`.

## Coverage
- [x] Document product/inventory, pricing/cost, finance, runway/cashflow, ticketing, service, subscription and workflow extension targets.
- [x] Preserve the MajikMoney-only monetary abstraction rule.
- [x] Keep domain engines, domain parsers and domain state machines outside the abstract base.

## Tests and documentation
- [x] Add runtime tests for factory defaults, updates, rollback, restriction helpers and serialization.
- [x] Add compile-time tests for aliases, generic metadata/settings, branded IDs and fluent updates.
- [x] Update README, masterplan, roadmap and checklist.
- [x] Add this design and implementation plan.
- [ ] Run `npm run typecheck`, `npm test`, `npm run build` and `npm run check` locally.
- [ ] Inspect emitted `dist/majik-sku.d.ts` and verify the package subpath from a packed install.

## Local verification

```powershell
npm run typecheck
npm test
npm run build
npm pack --dry-run
npm run check
```

Do not close the public facade verification items until the local commands and packed-package import check complete.
