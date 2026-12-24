# MajikSKU Usable Public Facade — Design

**Date:** 2026-12-24  
**Status:** Implemented in PR #9; local verification pending

## Intent

Make the focused `@thezelijah/majik-sku/majik-sku` package entry point useful on its own before downstream domain subclasses are introduced. A consumer should be able to create and manage a generic SKU directly, while domain developers retain the same strongly typed abstract extension contract.

The overall library is a universal, extendable SKU domain foundation. It should support products, services, subscriptions, tickets, inventory, finance, pricing, cost management, runway/cashflow modelling, investment/expense tracking, product tracking and business workflows through typed metadata, settings, concrete subclasses and independent capabilities.

## Decision

Keep two levels in the same public facade:

1. **Abstract `MajikSKU<TMetadata, TSettings, TId>`** — the shared contract for domain developers.
2. **Concrete `MajikSKURecord<TMetadata, TSettings, TId>`** — a generic ready-to-use record for applications that do not need a subclass.

Export `SKU` as a short class alias for `MajikSKURecord`, and `createMajikSKU()` / `createSKU()` as explicit and short factory names.

The factory accepts caller-owned ID, name, category and type. Optional description, SKU code, photos, status, visibility, restrictions and timestamps are supported. Defaults are `draft` status, `private` visibility, and the name as description. The factory does not allocate IDs.

## Update and management contract

- `update()` shallow-merges a patch for name, slug, metadata and settings.
- `updateMetadata()` and `updateSettings()` are focused typed wrappers.
- Update patches accept plain records and own data properties only. Accessors and hostile descriptor traps are not invoked.
- A candidate update is applied, then `validateSelf()` is run. If validation returns issues or throws, prior values/references are restored and `last_update` is unchanged.
- Successful updates change `last_update` once, after validation.
- Restriction helpers `restrict()` / `unrestrict()` manage the shared restriction fields without imposing a domain status state machine.
- `touch()` updates the common last-update timestamp without changing other fields.
- Existing specialized setters remain available and preserve fluent `this` typing.

The metadata/settings merge is intentionally shallow. A supplied nested object, such as `metadata.description`, replaces that nested value. Domain-specific deep merge semantics stay with the subclass or capability that owns the schema.

## Serialization contract

- `toBaseJSON()` remains the versioned shared projection (`baseSchemaVersion: 1`), with a frozen outer object and readonly TypeScript view.
- `toJSON()` returns the base projection so native `JSON.stringify(sku)` works.
- `serialize(space?)` returns JSON text via the overridable `toJSON()` method.
- Subclasses with additional runtime fields outside `metadata` and `settings` override `toJSON()` and extend the returned object.
- The base does not implement generic deserialization. Concrete domains own parsing, migrations, schema versioning and rich-value restoration.

Metadata and settings nested values remain reference-preserving in `toBaseJSON()`; `serialize()` naturally produces a JSON text snapshot at the time it is called. Runtime objects unsupported by JSON serialization (for example cyclic references or BigInt values) remain the responsibility of the owning domain's serialization contract.

## Universal extension coverage

| Domain family | Expected extension targets |
| --- | --- |
| Product | Product management, variants, attributes, product tracking |
| Inventory | Stock, locations, warehouses, reservations, inventory management |
| Pricing | Price books, pricing engines, discounts, rates |
| Cost | COGS/COS, cost models, cost management |
| Finance | Revenue, margin, expense tracking, investment management |
| Planning | Runway modelling, forecasts, cashflow modelling |
| Ticketing | Ticket management, admission, seat allocation, event inventory and entitlements |
| Service | Service management, capacity, schedules, rates |
| Subscription | Subscription modelling, recurring lifecycle and subscription management |
| Workflows | Business workflows, approvals, orchestration and cross-domain transitions |

These are extension targets, not universal root methods. Each domain/capability defines its own values, validation, state transitions, serialization and integration requirements. All monetary values and calculations use `@thezelijah/majik-money`; the abstract root remains money-neutral.

## Non-goals

- Add inventory, pricing, accounting, finance, runway, cashflow, ticket, service, subscription or workflow engines to the common root.
- Generate IDs in the abstract root or generic factory.
- Add a generic schema registry, deep-merge framework, deserialization framework, event bus or capability lifecycle engine.
- Force every SKU to have a price, stock balance, ticket capacity or billing cycle.
- Change the existing base metadata/settings generic order.

## Acceptance criteria

1. A consumer can instantiate `SKU` or call `createSKU()` without writing a subclass.
2. Domain developers can still extend `MajikSKU` and preserve metadata, settings and branded ID types.
3. Bulk updates are typed, fluent, validated and atomic on failure.
4. Accessor-backed update data is rejected without executing getters.
5. Restriction management and timestamp touch are exposed.
6. `JSON.stringify()`, `toJSON()` and `serialize()` preserve generic metadata/settings.
7. Subclasses can extend the JSON projection for additional runtime fields.
8. The focused public facade exports the concrete record, aliases and all common contracts.
9. Runtime tests and compile-time type tests cover the public facade.
10. Documentation describes the entire target domain range without claiming those engines are implemented in the base.
