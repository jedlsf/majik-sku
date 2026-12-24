# MajikSKU

**An extensible, strongly typed SKU-domain foundation for the Majik ecosystem.**

MajikSKU provides a shared abstract root for catalogued entities such as products, services, and subscriptions. It standardizes identity, common metadata, settings, lifecycle operations, validation, and shared serialization—without forcing every SKU to inherit inventory, billing, finance, or ticketing behavior.

> **Development status:** PRs #1–#7 are merged. PR #8 adds a dedicated public `./capabilities` package entry point and compile-time API coverage. The API remains pre-1.0 and may introduce breaking changes.

## Why MajikSKU?

MajikProduct, MajikService, and MajikSubscription share catalog concepts, but their business rules differ. MajikSKU establishes their common foundation while leaving domain-specific behavior to each subclass or composable capability.

The architecture is intended to support future extensions for product/service management, subscriptions/memberships, pricing/cost management, inventory/tracking, finance/revenue/cashflow/runway, capacity/supply planning, ticketing/admission, and business workflows. These are extension targets, not features implemented by the abstract root.

## Architecture

~~~text
                    MajikSKU<TMetadata, TSettings, TId>
                                  |
                +-----------------+-----------------+
                |                 |                 |
          MajikProduct       MajikService     MajikSubscription
                |                 |                 |
          Inventory/COGS       Capacity/COS       Billing/MRR/ARR
                \                 |                 /
                 +-------- Optional capabilities --+
~~~

## Serialization and mutability

The shared base projection includes MAJIK_SKU_BASE_SCHEMA_VERSION (currently 1), exposed as baseSchemaVersion by toBaseJSON(). This version identifies the common MajikSKU envelope only; concrete SKU types own their domain-specific schema versions, migrations, and deserialization.

Live MajikSKU instances intentionally keep metadata and settings mutable so subclasses can maintain domain-specific state. Common setters update last_update, but direct metadata/settings mutations do not automatically validate or update timestamps; call validateSelf() when validation is needed and have subclasses manage timestamps for their own direct mutations.

toBaseJSON() returns a fresh, frozen outer object with a recursively readonly TypeScript view. Its metadata and settings values are intentionally shared references, not deep clones or deep-frozen snapshots. Treat nested values in the projection as read-only. The base does not transform nested values, including future MajikMoney values.

## Validation

`validateBase()` returns a `MajikSKUValidationResult` for the shared root invariants. `validateSelf()` is the subclass extension point and returns the same result type. Each issue contains a stable `code`, a `field` path, and a human-readable `message`.

~~~ts
const result = sku.validateSelf();

if (!result.valid) {
  for (const issue of result.issues) {
    console.error(issue.code, issue.field, issue.message);
  }
}

// Throws MajikSKUValidationError with the complete result when invalid.
sku.assertValid();
~~~

Subclasses combine their own checks with the base result in base-first order:

~~~ts
override validateSelf(): MajikSKUValidationResult {
  const base = super.validateSelf();
  const domain = new MajikSKUValidationResult([
    {
      code: "majik-product.inventory.stock.invalid",
      field: "inventory.stock",
      message: "must be a non-negative integer"
    }
  ]);
  return MajikSKUValidationResult.combine(base, domain);
}
~~~

The base constructor validates only root-owned fields and never calls subclass overrides. Validation reads plain-record fields through own data descriptors rather than invoking getters; descriptor-trap failures and revoked photo-array proxies become structured issues. Validation methods run on demand after subclass initialization. The previous boolean return and `throwError` parameter are removed as a pre-1.0 breaking change.

## Installation

The package is not yet presented as a stable release. Once published:

~~~bash
npm install @thezelijah/majik-sku
~~~

## Quick use without a subclass

Use the concrete `SKU` alias and `createSKU()` factory when a generic catalog record is enough. The identifier is supplied by the caller so the owning application or domain keeps control of its ID format.

```ts
import { createSKU } from "@thezelijah/majik-sku/majik-sku";

const sku = createSKU({
  id: "sku-001",
  name: "Example Item",
  category: "General",
  type: "generic"
});

// Defaults: status = "draft", visibility = "private".
// An omitted description uses the SKU name.
sku
  .update({
    name: "Updated Item",
    metadata: { sku: "ITEM-001" },
    settings: { status: "active" }
  })
  .restrict("2027-01-01T00:00:00.000Z");

const json = sku.toJSON();
const serialized = sku.serialize(2);
```

For strict status/visibility unions or domain-specific fields, extend `MajikSKU` or instantiate `SKU<TMetadata, TSettings, TId>` with explicit contracts. The generic factory intentionally uses string status and visibility so a standalone record can evolve through application-defined states.

## Example

~~~ts
import {
  MajikSKU,
  type MajikSKUBaseMetadata,
  type MajikSKUInit,
  type MajikSKUSettings
} from "@thezelijah/majik-sku";

interface ProductMetadata extends MajikSKUBaseMetadata<"physical" | "digital"> {
  stock: number | null;
  attributes: Readonly<Record<string, string>>;
}

interface ProductSettings extends MajikSKUSettings<"active" | "inactive", "public" | "private"> {
  allowBackorder: boolean;
}

class ProductSKU extends MajikSKU<ProductMetadata, ProductSettings, string> {
  override readonly __type = "ProductSKU";

  constructor(init: MajikSKUInit<ProductMetadata, ProductSettings, string>) {
    super(init);
  }

  reduceStock(units: number): this {
    if (!Number.isInteger(units) || units <= 0) {
      throw new TypeError("units must be a positive integer.");
    }
    if (this.metadata.stock !== null) {
      this.metadata.stock = Math.max(0, this.metadata.stock - units);
    }
    return this;
  }
}
~~~

Domain-specific behavior belongs in the subclass or a separately composed capability.

## Universal SKU domain coverage

MajikSKU is intended to be a shared identity and extension point across these domains:

| Domain family | Extension targets |
| --- | --- |
| Product and inventory | Product management, variants, stock, warehouses, inventory management, product tracking |
| Pricing and cost | Pricing engines, price books, rates, cost management, COGS/COS |
| Finance | Revenue and margin models, expense tracking, investment management |
| Planning | Runway modelling, forecasting, cashflow modelling and liquidity scenarios |
| Ticketing and admission | Ticket management, seat allocation, events, admission, entitlements |
| Service and subscription | Service management, capacity, subscription modelling and subscription management |
| Business operations | Business workflows, approvals, lifecycle orchestration and cross-domain processes |

These are supported extension targets, not features implemented by the abstract root. Each family should be a separately typed domain or capability with its own invariants, validation, state transitions and serialization. Pricing, cost, finance, cashflow and runway APIs must use `MajikMoney` from `@thezelijah/majik-money`; the core SKU identity remains money-neutral.

## Project structure

All core implementation lives under src/core. Consumers import through public facades:

- src/index.ts — package root.
- src/majik-sku.ts — focused public SKU facade with the abstract root, concrete record, aliases, factory and common contracts.

Shared helpers live under src/core/utils. Internal paths are not public API.

## Optional capabilities

Capability behavior remains outside the abstract root. A concrete SKU can expose fixed capabilities as ordinary typed properties, or own a registry when capabilities need to be attached and removed at runtime.

A capability uses a stable, namespaced key. The original config generic remains the first type parameter; the optional second parameter narrows the key to a literal:

~~~ts
import {
  MajikSKUCapabilityRegistry,
  type MajikSKUCapability
} from "@thezelijah/majik-sku/capabilities";

interface InventoryCapability
  extends MajikSKUCapability<
    { readonly warehouseId: string },
    "majik.product.inventory"
  > {
  readonly availableUnits: number;
}

interface PricingCapability
  extends MajikSKUCapability<
    { readonly priceBookId: string },
    "majik.product.pricing"
  > {
  readonly priceBookId: string;
}

type ProductCapability = InventoryCapability | PricingCapability;

const inventoryCapability: InventoryCapability = {
  key: "majik.product.inventory",
  config: { warehouseId: "warehouse-001" },
  availableUnits: 42
};
const pricingCapability: PricingCapability = {
  key: "majik.product.pricing",
  config: { priceBookId: "retail-default" },
  priceBookId: "retail-default"
};

const capabilities = new MajikSKUCapabilityRegistry<ProductCapability>();
capabilities.register(inventoryCapability);
capabilities.register(pricingCapability);

const inventory = capabilities.get("majik.product.inventory");
// inventory is InventoryCapability | undefined
~~~

A registry enforces one capability per key, rejects duplicate registration rather than silently replacing an implementation, preserves registration order, and provides typed lookup for a closed capability union. Removing a capability is explicit through unregister(); clear() removes all registrations.

The registry belongs to the concrete SKU domain, not MajikSKU. It preserves capability object references and does not clone or freeze capability objects, validate domain-specific state, serialize capabilities, or manage their lifecycle. Concrete SKU classes own those concerns. A registry is optional; static composition through class properties and interfaces remains the simpler choice when the set of capabilities is fixed.

Consumers can import capability APIs from the focused `@thezelijah/majik-sku/capabilities` package subpath. The package root continues to re-export the same symbols for convenience.

## Money handling

Use MajikMoney from @thezelijah/majik-money for every monetary value and calculation across pricing, cost, finance, cashflow, and runway capabilities. Do not introduce custom money types, floating-point monetary amounts, or raw numeric/string money fields. Numeric quantities, ratios, and percentages are not monetary values and may use appropriate primitive types.

MajikSKU itself remains money-neutral: a catalog identity does not imply that every SKU has a price or balance. The MajikMoney package is already installed as a package dependency for downstream money-aware capabilities.

## Development

**Requirements:** Node.js >=22.12.0 and npm.

~~~bash
npm install
npm run typecheck
npm test
npm run build
~~~

Or run all checks:

~~~bash
npm run check
~~~

Vitest unit tests live in tests/unit. Compile-time generic assertions live in tests/types and are included in npm run typecheck.

## Design documents

- [Masterplan](./MASTERPLAN.md)
- [Checklist](./CHECKLIST.md)
- [Roadmap](./ROADMAP.md)
- [Design specification](./docs/superpowers/specs/2026-12-24-majik-sku-design.md)
- [Initial foundation plan](./docs/superpowers/plans/2026-12-24-majik-sku-foundation.md)\n- [Core hardening plan](./docs/superpowers/plans/2026-12-24-majik-sku-core-hardening.md)
- [Validation design](./docs/superpowers/specs/2026-12-24-majik-sku-validation-design.md)
- [Validation implementation plan](./docs/superpowers/plans/2026-12-24-majik-sku-validation-plan.md)
- [Usable public facade design](./docs/superpowers/specs/2026-12-24-majik-sku-usable-facade-design.md)
- [Usable public facade plan](./docs/superpowers/plans/2026-12-24-majik-sku-usable-facade-plan.md)

## Engineering principles

- Strong types; no explicit or inferred any.
- Generic, extensible metadata and settings.
- DRY utilities without forcing unrelated domain behavior together.
- All money-bearing fields and calculations use @thezelijah/majik-money; the abstract identity root remains money-neutral.
- Vitest and compile-time type-contract checks.
- Breaking changes are acceptable before 1.0.
- No CI workflow is included in this initialization scope.

---

## License

[Apache-2.0](LICENSE) — free for personal and commercial use.

---

## Author

Developed by **Josef Elijah Fabian (Zelijah)** | [Majikah Solutions OPC](https://majikah.solutions/about)

**Developer**: [Josef Elijah Fabian](https://github.com/jedlsf)

**GitHub**: [https://github.com/jedlsf](https://github.com/jedlsf)

**Project Repository**: [https://github.com/jedlsf/majik-sku](https://github.com/jedlsf/majik-sku)

---

## Contact

- **Business Email**: [business@majikah.solutions](mailto:business@majikah.solutions)
- **Official Website**: [https://www.thezelijah.world](https://www.thezelijah.world)
- **Majikah Ecosystem**: [https://majikah.solutions](https://majikah.solutions)


