# MajikSKU Foundation — Design Specification

**Status:** Approved for foundation/scaffold work  
**Date:** 2026-12-24  
**Repository:** https://github.com/jedlsf/majik-sku

## Intent

Create a domain-neutral, strongly typed TypeScript foundation for catalogued SKU entities. The first consumers are MajikProduct, MajikService, and MajikSubscription. The same abstraction should support future pricing, finance, cashflow, inventory, ticketing, tracking, and business-workflow domains.

MajikSKU represents common catalog identity and metadata. It is not a monolithic business engine and does not imply every SKU has inventory, a price, recurring billing, or ticket semantics.

## Goals

- Provide an abstract MajikSKU root class.
- Make metadata extensible with TMetadata extends MajikSKUBaseMetadata.
- Preserve strongly typed settings, identifiers, and subclass metadata.
- Require strict TypeScript and prohibit explicit or inferred any.
- Centralize shared helpers under src/core/utils.
- Keep all core implementation under src/core.
- Expose public entry points through src/index.ts and src/majik-sku.ts.
- Support Vitest unit tests and compile-time type tests.
- Keep the abstract identity root money-neutral; use MajikMoney from @thezelijah/majik-money for every money-bearing capability and field.
- Permit breaking changes while pre-1.0.

## Non-goals

- Implement full finance, accounting, cashflow, inventory, pricing, capacity, ticketing, or workflow engines in the root.
- Encode product/service/subscription-specific rules in MajikSKU.
- Generate domain-specific IDs inside the abstract base class.
- Make subclass-specific serialization the base class's responsibility.
- Add a CI workflow in the initialization PR.
- Add runtime dependencies without a demonstrated core requirement.

## Design approaches considered

### 1. Inheritance-only monolithic root

A large base class would contain every possible finance, stock, capacity, ticket, billing, and workflow method. Rejected because most methods would be irrelevant to many subclasses and the root would become difficult to maintain.

### 2. Composition-only contracts

Shared interfaces and utilities would be exported without a common abstract root. Rejected because this loses a single polymorphic SKU contract and the requested inheritance model.

### 3. Hybrid abstract root plus composable capabilities — selected

MajikSKU<TMetadata, TSettings, TId> owns identity, common metadata, common settings, lifecycle operations, base validation, and the common JSON shape. Domain capabilities remain independent contracts/modules composed by concrete classes. Subclasses own IDs, domain state, validation extensions, finance, and serialization.

## Generic contract

- TMetadata extends MajikSKUBaseMetadata preserves common fields and permits additional domain fields.
- TSettings extends MajikSKUSettings preserves literal status and visibility types and permits additional settings.
- TId extends string supports branded and domain-specific identifiers.
- Public APIs must never widen these generics to any.

## Common metadata

- sku?: string
- category: string
- type: TType
- description: { text: string; html?: string; seo?: string }
- photos?: readonly string[]

Child metadata interfaces extend this contract.

## Common settings

Generic status and visibility values plus optional system restriction settings (isRestricted, restrictedUntil). Child settings can add domain-specific values.

## Shared behavior

The root owns common name/slug, category/SKU/type, description/photo helpers, status/visibility/restriction setters, timestamps, base validation, and toBaseJSON(). It does not own a domain-specific initialize() factory or static parser.

## Identity policy

The base receives an ID; it does not mint one. Concrete domains retain their own ID prefixes, brands, and allocation policies.

## Serialization policy

toBaseJSON() returns the common serialized shape with baseSchemaVersion 1, exposed through MAJIK_SKU_BASE_SCHEMA_VERSION. This marker versions only the shared base envelope. A subclass adds domain-specific fields and owns its domain schema version, migration, and deserialization. The base does not transform MajikMoney or other rich external values.

The base projection is a fresh frozen outer object with a recursively readonly TypeScript view. Its metadata and settings references are shared with the live instance; the root does not deep-clone or deep-freeze arbitrary nested values.

## Mutability policy

Live metadata and settings remain intentionally mutable for domain extensibility. Common setters update last_update. Direct metadata/settings mutations do not automatically update timestamps or run validation; call validateSelf() when validation is required, and let subclasses manage timestamps for direct domain-state changes.

## Money policy

All monetary values, prices, rates, costs, balances, and money calculations use MajikMoney from @thezelijah/majik-money. Do not introduce custom money abstractions, raw numeric monetary fields, floating-point amounts, or raw string amounts. Non-monetary counts, ratios, and percentages remain ordinary domain values.

The abstract MajikSKU root remains money-neutral and must not impose a price or balance on every SKU. Pricing, costs, finance, cashflow, and runway capabilities use MajikMoney directly when implemented.

## Capability policy

Pricing, inventory, finance, cost, cashflow, capacity, ticketing, tracking, and workflow functionality remain independently composable. They are not added to the abstract root merely because one or more consumers need them.

## Folder and public API policy

All runtime core code, contracts, and core helpers belong under src/core. src/majik-sku.ts is a focused facade. src/index.ts is the package-wide public facade. Consumers should not need deep imports into internal core paths. Shared utilities belong under src/core/utils.

## TypeScript and testing requirements

- strict: true
- noImplicitAny: true
- strictNullChecks: true
- noUncheckedIndexedAccess: true
- exactOptionalPropertyTypes: true
- useUnknownInCatchVariables: true
- Vitest unit tests under tests/unit
- Compile-time contract checks under tests/types
- Public generics preserve literal unions and subclass metadata.
- Runtime tests cover validation, mutation, base serialization shape, and edge cases.

## Initial dependency policy

The package is ESM-first and uses TypeScript and Vitest as development dependencies. It already includes @thezelijah/majik-money as its money abstraction dependency; the base identity class does not require monetary fields or import it. The scaffold targets Node.js >=22.12.0, TypeScript ^7.1.2, and Vitest ^5.1.2. Compatibility must be re-evaluated before release.

## Approved folder structure

~~~text
src/
├── core/
│   ├── capabilities/index.ts
│   ├── contracts/
│   ├── metadata/
│   ├── serialization/
│   ├── settings/
│   ├── types/
│   ├── utils/
│   ├── validation/
│   ├── index.ts
│   └── majik-sku.ts
├── index.ts
└── majik-sku.ts
~~~

Tests live in tests/unit and tests/types. Future capability implementations may add subfolders beneath src/core/capabilities, but must not inflate the base class.

## Acceptance criteria

1. A concrete class extends MajikSKU with its own metadata, settings, and ID types.
2. Common setters preserve the concrete subclass return type (this).
3. Shared fields remain typed and subclass metadata is not erased.
4. toBaseJSON() emits the shared discriminated JSON shape.
5. The base does not generate IDs or define monetary fields or calculations.
6. Core implementation lives under src/core.
7. Root facades expose supported public APIs.
8. Unit and type tests cover behavior and generic preservation.
9. TypeScript compiles with strict options and no any.
10. No CI workflow is introduced in initialization.
