# MajikSKU — Roadmap

This roadmap separates the reusable domain foundation from optional capabilities and downstream migrations. Phase 0 is merged; Phase 1 is the current work.

## Phase 0 — Repository foundation (merged)

- Initialize package and public entry points.
- Establish approved folder structure.
- Add generic contracts and abstract root scaffold.
- Add shared utilities.
- Add strict TypeScript and Vitest configurations.
- Add masterplan, checklist, README, design, implementation plan, and PR template.
- No CI workflows.

## Phase 1 — Core contract hardening

**This PR covers the validation, utility, and generic typing portion of this phase.**

- Validate required and optional base metadata/settings through one shared collector.
- Validate optional SKU, description, photo, status, visibility, and system restriction fields.
- Make date and record guards safe for unknown runtime inputs, including revoked proxies and sparse photo arrays.
- Prove branded ID and fluent subclass typing.
- Establish MajikMoney as the sole monetary abstraction for future money-aware capabilities.
- Review mutability and readonly guarantees.
- Define validation issue codes and serialization versioning.
- Ensure declarations expose no any.
- Confirm ESM exports and package build.

## Phase 2 — MajikProduct integration

- Write migration design.
- Extend MajikSKU with product metadata/settings.
- Keep inventory, SRP, COGS, and finance behavior in product domain/capabilities.
- Preserve or deliberately version serialized data.
- Add regression and type compatibility tests.

## Phase 3 — MajikService integration

- Write migration design.
- Extend MajikSKU with service metadata/settings.
- Keep rates, COS, capacity, and service finance domain-specific.
- Add regression and type compatibility tests.

## Phase 4 — MajikSubscription integration

- Write migration design.
- Extend MajikSKU with subscription metadata/settings.
- Keep billing cycles, trials, recurring calculations, MRR/ARR, COS, and finance domain-specific.
- Add regression and type compatibility tests.

## Phase 5 — Shared capability contracts

Prioritize capabilities with multiple real consumers and genuinely shared invariants:
pricing, inventory, costs, finance, cashflow/runway, capacity/supply, ticketing/admission, tracking/entitlements, and workflows.

Every capability stays independently testable and must not force unrelated SKU domains to implement it.

## Phase 6 — Ecosystem adoption

- Document subclass authoring.
- Publish migration examples.
- Establish semantic-versioning and compatibility policy.
- Add downstream SDK integration examples.
- Decide whether each capability belongs in this package or a separate package.

## Release criteria

A stable 1.0 requires successful manual verification, complete core tests, reviewed public declarations, migration coverage for the three initial consumers, and documented serialization/versioning policy.
