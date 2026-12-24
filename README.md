# MajikSKU

**A small, strongly typed foundation for building your own product, service, subscription, and catalog models.**

MajikSKU provides the shared structure behind a catalog record: identity, name, category, metadata, settings, lifecycle updates, validation, and a common JSON representation. It is deliberately domain-neutral. You define the product or service rules that matter to your application, including inventory, pricing, billing, capacity, or other domain behavior.

> **Release status:** MajikSKU is currently pre-1.0. Public types and behavior may change between minor releases before 1.0.

## What it provides

- A generic abstract `MajikSKU` base class for your own domain models.
- A ready-to-use `SKU` record and `createSKU()` factory for straightforward catalog entries.
- Typed metadata and settings that can be extended with your own fields.
- Common setters, shallow-merge updates, lifecycle restriction helpers, and validation.
- A versioned base JSON projection.
- An optional capability registry for behavior owned by a concrete SKU domain.
- Public TypeScript declarations and focused package entry points.

MajikSKU does not create identifiers for you. Your application or domain decides how IDs are generated and what format they use.

## Install

~~~bash
npm install @thezelijah/majik-sku
~~~

The package must be available in the npm registry configured for your project. See the [Installation Guide](./INSTALLATION_GUIDE.md) for setup steps and copy-ready examples.

## Quick start

Create a generic SKU record when you do not need a custom class:

~~~ts
import { createSKU } from "@thezelijah/majik-sku";

const sku = createSKU({
  id: "sku-001",
  name: "Everyday Backpack",
  category: "Accessories",
  type: "physical",
  description: "A durable everyday backpack.",
  status: "active",
  visibility: "public"
});

sku.update({
  name: "Everyday Backpack — 20 L",
  metadata: {
    sku: "BAG-20L"
  }
});

sku.assertValid();

const json = sku.toJSON();
const serialized = sku.serialize(2);
~~~

The factory uses `draft` status and `private` visibility when those values are omitted. When `description` is omitted, its plain-text value defaults to the SKU name.

## Extend it for your domain

Create a subclass when you need domain-specific types or behavior. Extend the common metadata and settings interfaces with your own fields, then add your own methods and validation.

~~~ts
import {
  MajikSKU,
  type MajikSKUBaseMetadata,
  type MajikSKUInit,
  type MajikSKUSettings
} from "@thezelijah/majik-sku";

interface ProductMetadata extends MajikSKUBaseMetadata<"physical" | "digital"> {
  stock: number | null;
}

interface ProductSettings
  extends MajikSKUSettings<"draft" | "active" | "archived", "public" | "private"> {
  allowBackorder: boolean;
}

class ProductSKU extends MajikSKU<ProductMetadata, ProductSettings, string> {
  override readonly __type = "ProductSKU";

  constructor(init: MajikSKUInit<ProductMetadata, ProductSettings, string>) {
    super(init);
  }

  setStock(stock: number | null): this {
    if (stock !== null && (!Number.isInteger(stock) || stock < 0)) {
      throw new TypeError("stock must be a non-negative integer or null.");
    }

    return this.updateMetadata({ stock });
  }
}
~~~

Subclasses own their additional validation and serialization. See the [Installation Guide](./INSTALLATION_GUIDE.md) for a complete example.

## Optional capabilities

The capability registry lets a concrete domain attach optional, typed capabilities without making every SKU support every domain feature.

Import it from the dedicated entry point:

~~~ts
import {
  MajikSKUCapabilityRegistry,
  type MajikSKUCapability
} from "@thezelijah/majik-sku/capabilities";

interface InventoryCapability
  extends MajikSKUCapability<{ warehouseId: string }, "example.product.inventory"> {
  readonly availableUnits: number;
}

const inventory: InventoryCapability = {
  key: "example.product.inventory",
  config: { warehouseId: "warehouse-001" },
  availableUnits: 42
};

const capabilities = new MajikSKUCapabilityRegistry<InventoryCapability>();
capabilities.register(inventory);

const registeredInventory = capabilities.get("example.product.inventory");
~~~

A registry preserves insertion order and the original capability object references. It rejects duplicate keys, requires an own data-property key, and applies bounded-data checks to an optional `config` value. It does not clone or freeze capabilities, or validate their domain-specific meaning. The registry is optional; a fixed set of capabilities can also be composed with ordinary class properties and interfaces.

## Design boundaries

- The base model owns shared SKU identity and common catalog fields only.
- Concrete SKU classes own domain rules, domain-specific state, and domain-specific serialization.
- Updates to metadata and settings are shallow merges. Nested objects are replaced rather than recursively merged.
- `toBaseJSON()` freezes only the outer projection; its metadata and settings values remain live references. The default `toJSON()` instead creates a bounded data projection. `serialize()` performs full SKU validation before producing JSON text.
- Input and serialization paths enforce bounded data limits and inspect own data properties without invoking getters; see the [Security Policy](./SECURITY.md) for exact limits and compatibility details. A subclass override of `toJSON()` is trusted application code.
- Use `MajikMoney` from `@thezelijah/majik-money` for monetary values and calculations in pricing, cost, finance, cashflow, and runway extensions. The shared SKU identity remains money-neutral.

## Documentation

| Guide | What it covers |
| --- | --- |
| [Installation Guide](./INSTALLATION_GUIDE.md) | Install the package and build a working integration step by step. |
| [API Reference](./API_REFERENCE.md) | Public classes, types, methods, validation, and utility functions. |
| [CLI README](./CLI_README.md) | Available command-line workflows and the current CLI status. |
| [Security Policy](./SECURITY.md) | How to report a possible security vulnerability. |

## Package entry points

- `@thezelijah/majik-sku` — the complete public API.
- `@thezelijah/majik-sku/majik-sku` — the core SKU model, factory, validation, and related types.
- `@thezelijah/majik-sku/capabilities` — the optional capability registry and contracts.

Import from these package entry points. Internal source folders are implementation details and are not supported import paths.

## Compatibility

This package is pre-1.0. Review the release notes and API reference when upgrading, and test integrations before adopting a new version.

---

## License

[Apache-2.0](LICENSE) — free for personal and commercial use.

---

## Author and maintenance

Created and maintained independently by **Zelijah**.

- **GitHub**: [github.com/jedlsf](https://github.com/jedlsf)
- **Project repository**: [github.com/jedlsf/majik-sku](https://github.com/jedlsf/majik-sku)
- **Personal website**: [thezelijah.world](https://www.thezelijah.world)

## Support

- For usage questions and ordinary bug reports, use [GitHub Issues](https://github.com/jedlsf/majik-sku/issues).
- For security-sensitive reports, follow the [Security Policy](./SECURITY.md).
