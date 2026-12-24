# MajikSKU

**An extensible, strongly typed SKU-domain foundation for the Majik ecosystem.**

MajikSKU provides a shared abstract root for catalogued entities such as products, services, and subscriptions. It standardizes identity, common metadata, settings, lifecycle operations, validation, and shared serialization—without forcing every SKU to inherit inventory, billing, finance, or ticketing behavior.

> **Development status:** Initial foundation scaffold. The API is pre-1.0 and may introduce breaking changes.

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

## Installation

The package is not yet presented as a stable release. Once published:

~~~bash
npm install @thezelijah/majik-sku
~~~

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

## Project structure

All core implementation lives under src/core. Consumers import through public facades:

- src/index.ts — package root.
- src/majik-sku.ts — focused root-class and contract entry.

Shared helpers live under src/core/utils. Internal paths are not public API.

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
- [Implementation plan](./docs/superpowers/plans/2026-12-24-majik-sku-foundation.md)

## Engineering principles

- Strong types; no explicit or inferred any.
- Generic, extensible metadata and settings.
- DRY utilities without forcing unrelated domain behavior together.
- No runtime dependency on MajikMoney or other Majik SDKs.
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


