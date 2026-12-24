## Summary

Describe the purpose and scope of this change.

## Change type

- [ ] Feature
- [ ] Bug fix
- [ ] Refactor
- [ ] Documentation
- [ ] Breaking change
- [ ] Build/tooling

## Architecture review

- [ ] Core implementation remains under src/core.
- [ ] Public API is exposed through src/index.ts and/or src/majik-sku.ts.
- [ ] Shared helpers belong in src/core/utils.
- [ ] Generic metadata/settings preserve subclass-specific types.
- [ ] No explicit or inferred any was introduced.
- [ ] Domain-specific behavior has not leaked into the abstract root.
- [ ] Serialization and validation preserve domain-specific contracts.\n- [ ] Money-bearing fields use MajikMoney from @thezelijah/majik-money; no custom money type or numeric monetary amount was added.

## Verification

- [ ] npm run typecheck
- [ ] npm test
- [ ] npm run build
- [ ] Manual review of declarations and exports

## Compatibility

- [ ] No breaking change
- [ ] Breaking change documented with migration guidance
- [ ] Not applicable

## Scope confirmation

- [ ] No CI workflow was added unless explicitly requested.
- [ ] Documentation and roadmap reflect the implementation.
- [ ] Tests cover new behavior and relevant edge cases.

## Additional notes

Add implementation notes, trade-offs, or follow-up work.
