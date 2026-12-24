# MajikSKU — Masterplan

> A reusable, strongly typed SKU-domain foundation for the Majik ecosystem.

**Status:** PRs #1–#7 merged; PR #8 adds a dedicated public capabilities package entry point.  
**Package:** @thezelijah/majik-sku  
**Repository:** https://github.com/jedlsf/majik-sku

## Vision

MajikSKU is the common domain foundation for catalogued offerings and SKU-addressable entities. It standardizes identity, description, classification, validation, and shared serialization while allowing each business domain to extend metadata and behavior.

The goal is not to make every object behave like a product. Products, services, subscriptions, tickets, licenses, packages, and memberships may share catalog identity without sharing inventory, pricing, billing, capacity, or lifecycle rules.

## Intended ecosystem coverage

The foundation should enable product management and tracking; inventory and stock management; pricing engines and price books; cost management (including COGS/COS); finance, expense and investment management; runway and cashflow modelling; ticketing, admission and seat management; service and subscription modelling/management; and business workflows. These remain independently owned domain or capability families, not mandatory behavior on every SKU.

These are capability domains and integration targets, not promises that the abstract root implements every engine.

## Core principles

1. **One identity contract:** identifier, name, slug, timestamps, metadata, and settings.
2. **Generic by default:** TMetadata, TSettings, and TId retain their concrete types.
3. **Composition over a bloated base:** universal behavior only; optional domains stay separate.
4. **DRY, not forced reuse:** share code only where behavior and invariants are genuinely the same.
5. **No implicit escape hatches:** no any, unchecked generic widening, or opaque public payloads where typed contracts are practical.
6. **Deterministic public API:** consumers use root facades, not internal paths.
7. **Versioned, domain-owned serialization:** the shared base envelope carries baseSchemaVersion 1; subclasses own their domain-specific payload versioning, migration, and deserialization.
8. **Domain-owned IDs:** base accepts IDs and makes no prefix/allocation assumptions.
9. **Breaking changes before 1.0 are acceptable.**
10. **Test runtime and type behavior:** Vitest for behavior, TypeScript for generic contracts.

## Money standard

All monetary fields, prices, rates, costs, balances, and monetary calculations use MajikMoney from @thezelijah/majik-money. Do not create a parallel money class or represent monetary amounts as JavaScript numbers or raw strings. Non-monetary quantities, ratios, and percentages may retain appropriate numeric types.

The abstract MajikSKU root remains money-neutral: it does not require every SKU to have a price, balance, or other monetary field. Pricing, cost, finance, cashflow, and runway capabilities use MajikMoney when they are introduced.

## Architecture

~~~text
MajikSKU<TMetadata, TSettings, TId> (abstract)
  ├── shared identity and lifecycle
  ├── shared metadata and settings
  ├── common setters and validated updates
  └── versioned base JSON / serialization

MajikSKURecord<TMetadata, TSettings, TId> (concrete)
  ├── ready-to-use generic SKU record
  └── SKU / createSKU convenience aliases

Concrete domains
  ├── MajikProduct       -> inventory, COGS, product pricing
  ├── MajikService       -> capacity, COS, service pricing
  ├── MajikSubscription  -> billing, trials, MRR, ARR
  └── future SKU types   -> their own domain invariants

Composable capability families
  ├── pricing
  ├── inventory
  ├── cost and finance
  ├── cashflow and runway
  ├── capacity and supply
  ├── ticketing and admission
  ├── entitlements and tracking
  └── business workflows
~~~

Inheritance establishes identity and common catalog behavior. Capabilities add optional behavior without coupling unrelated domains.

## Full target folder structure

~~~text
majik-sku/
├── .github/pull_request_template.md
├── docs/superpowers/
│   ├── specs/
│   └── plans/
├── src/
│   ├── core/
│   │   ├── capabilities/
│   │   │   ├── pricing/       # future
│   │   │   ├── inventory/    # future
│   │   │   ├── finance/      # future
│   │   │   ├── cashflow/     # future
│   │   │   ├── costs/        # future
│   │   │   ├── capacity/     # future
│   │   │   ├── ticketing/    # future
│   │   │   ├── tracking/     # future
│   │   │   ├── workflows/    # future
│   │   │   └── index.ts
│   │   ├── contracts/
│   │   ├── metadata/
│   │   ├── serialization/
│   │   ├── settings/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── validation/
│   │   ├── index.ts
│   │   ├── majik-sku.ts
│   │   └── majik-sku-record.ts
│   ├── index.ts
│   └── majik-sku.ts
├── tests/
│   ├── fixtures/
│   ├── types/
│   └── unit/
├── MASTERPLAN.md
├── CHECKLIST.md
├── README.md
├── ROADMAP.md
├── LICENSE
├── package.json
├── tsconfig.json
├── tsconfig.build.json
└── vitest.config.ts
~~~

Capability subfolders are future extension points and should be introduced only with defined contracts and meaningful tests. All core implementation stays under src/core; root source files are facades only.

## Ready-to-use public facade

Consumers can use `MajikSKURecord` (short alias: `SKU`) directly without defining a subclass. `createMajikSKU()` (short alias: `createSKU()`) provides a compact factory that accepts identity, name, category and type, with optional SKU code, description, photos, status, visibility, restriction settings and timestamps. It uses conservative defaults (`draft`, `private`, and the name as description) and leaves ID generation to the caller.

The abstract `MajikSKU` remains the extension contract. Its fluent `update()`, `updateMetadata()`, and `updateSettings()` methods shallow-merge typed patches, validate the complete object, roll back invalid changes, and update `last_update` only after success. `restrict()` / `unrestrict()` manage the common restriction fields. `toJSON()` and `serialize()` provide a JSON boundary based on the versioned base projection; subclasses with additional state outside metadata/settings override `toJSON()`. Domain parsers and migrations remain domain-owned.

## Root responsibilities

MajikSKU owns identity, name/slug, common SKU/category/type/description/photos, common status/visibility/restrictions, timestamps, shared validation, validated common updates, and the versioned base JSON projection. It remains abstract; `MajikSKURecord` is the concrete no-subclass option.

It does not own SKU ID generation, SRP/rates/billing cycles/pricing strategies, inventory/warehouse stock, COGS/COS/ledger/tax calculations, revenue/profit/MRR/ARR/runway/cashflow engines, capacity plans, ticket allocation, or order/payment/subscription/event/workflow state machines.

## Validation contract

Base validation inspects plain-record fields through own data descriptors. Accessor properties are not invoked; unreadable descriptors and revoked/hostile photo-array proxies become ordinary structured validation issues. This protects constructor-time and on-demand validation from leaking raw exceptions while preserving the existing stable issue codes.

Base validation returns an immutable `MajikSKUValidationResult` with ordered issues carrying stable namespaced codes, field paths, and messages. Subclasses override `validateSelf()` and combine their own result after `super.validateSelf()`. `assertValid()` is the explicit throwing boundary and retains the complete result in `MajikSKUValidationError`. The base constructor validates only base-owned invariants and never invokes subclass validation during construction.

## Serialization and mutability contract

The common base projection exposes MAJIK_SKU_BASE_SCHEMA_VERSION (currently 1) as baseSchemaVersion. This marker versions the shared MajikSKU envelope, not a concrete product, service, or subscription payload. Concrete classes own domain-specific schema versions and parsers.

The live MajikSKU instance keeps metadata and settings mutable. Common setters update last_update; direct metadata/settings mutations do not automatically validate or update timestamps. Call validateSelf() when validation is required, and let concrete domains manage timestamps for direct domain-state changes.

toBaseJSON() returns a new frozen outer object with a recursively readonly TypeScript view. It intentionally shares the instance's metadata and settings references: the base does not deep-clone, deep-freeze, or transform generic nested values. Consumers must treat nested values in the projection as read-only. This preserves rich domain values and avoids changing types such as MajikMoney.

## Extensibility example

~~~ts
interface ProductMetadata extends MajikSKUBaseMetadata<"physical" | "digital"> {
  inventory: { stock: number | null; warehouseId?: string };
  attributes: Readonly<Record<string, string>>;
}
~~~

Concrete classes extend MajikSKU<ProductMetadata, ProductSettings, ProductId>. Public methods preserve subclass metadata, settings, literal unions, and branded IDs.

## Capability composition and registration

Capabilities are optional domain-owned objects, not universal methods or fields on MajikSKU.

- Use ordinary typed properties/interfaces for a fixed capability set.
- Use MajikSKUCapabilityRegistry only when a concrete SKU needs optional runtime registration and removal.
- Give each capability a stable, namespaced, non-empty key (for example, majik.product.inventory).
- A registry permits one object per key. Duplicate registration throws; replacement requires explicit unregister followed by register.
- A closed registry generic is a union of the capability interfaces it accepts. Lookups narrow to the matching key.
- Registration order is preserved. list() returns a frozen array snapshot while retaining references to the capability objects.
- The registry does not clone or freeze capability objects, validate domain state, serialize data, or run initialization/disposal hooks.
- The concrete domain owns its registry, capability state, validation, lifecycle, and serialization. MajikSKU does not expose a registry or alter its three generic parameters.

This is a composition utility, not a capability framework. Do not add capability-specific business rules, dependency graphs, event systems, or lifecycle hooks until real consumers establish those requirements.

## Engineering standards

- ESM-first with explicit public exports.
- TypeScript strict mode, noImplicitAny, noUncheckedIndexedAccess, exactOptionalPropertyTypes.
- Avoid new runtime dependencies without a demonstrated need; the package already includes @thezelijah/majik-money as its sole money abstraction.
- Shared pure helpers under src/core/utils.
- Cohesive modules and explicit barrels.
- Vitest runtime tests and compile-time type fixtures.
- No CI workflow in initialization; manual local verification is expected.
- No consumer deep imports into internal src/core paths.
- Public package subpaths must map to dedicated source facades and emitted declarations; internal core paths remain private.

## Implementation sequence

1. Establish contracts, types, and package boundaries.
2. Implement shared pure utilities.
3. Implement the abstract root and common metadata/settings mutations.
4. Standardize validation and base serialization.
5. Add type and runtime test coverage.
6. Finalize root, focused SKU, and capability facades and package exports.
7. Provide a concrete generic SKU record, convenience factory aliases, validated update/management methods, and JSON serialization before introducing domain subclasses.
7. Define optional capability composition and registration contracts.
8. Prepare migration guides for MajikProduct, MajikService, and MajikSubscription.
9. Migrate each SDK independently and verify domain-specific behavior.
10. Add optional capability families in separate testable work.
11. Release stable 1.0 after initial consumers pass compatibility review.

## Definition of done

The foundation is ready for downstream adoption when the root builds independently, generics preserve subclass types, base serialization does not erase domain fields, tests pass, public facades are stable, and unrelated business logic has not leaked into the root.
