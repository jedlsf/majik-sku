# MajikSKU API Reference

This page documents the supported public API of `@thezelijah/majik-sku`. Import from the package entry points listed below; internal source paths are implementation details.

MajikSKU is pre-1.0. Public types and behavior may change before the first stable release.

## Package entry points

| Import | Contents |
| --- | --- |
| `@thezelijah/majik-sku` | Complete public API, including common utilities |
| `@thezelijah/majik-sku/majik-sku` | SKU classes, factory, contracts, validation, and identity types |
| `@thezelijah/majik-sku/capabilities` | Capability descriptor and registry |

## Core classes

### `MajikSKU<TMetadata, TSettings, TId>`

Abstract base class for a SKU domain. It owns common identity, metadata, settings, timestamps, lifecycle helpers, validation, and the shared JSON projection. Extend it when your domain needs its own fields or behavior.

Generic parameters:

| Parameter | Meaning |
| --- | --- |
| `TMetadata` | Metadata extending `MajikSKUBaseMetadata` |
| `TSettings` | Settings extending `MajikSKUSettings` |
| `TId` | String-based identifier type |

The constructor is `protected`. A subclass supplies a `MajikSKUInit` value and calls `super(init)`. The constructor validates common fields only; it does not call subclass overrides before subclass initialization is complete.

#### Properties

| Property | Type | Description |
| --- | --- | --- |
| `__type` | `string` | Abstract runtime name supplied by the concrete subclass. |
| `__object` | `"class"` | Identifies the live instance as a class object. |
| `id` | `TId` (readonly) | Caller-supplied identifier. |
| `slug` | `string` | URL-friendly name. |
| `name` | `string` | Display name. |
| `timestamp` | `string` (readonly) | Creation timestamp in canonical ISO-8601 UTC format. |
| `last_update` | `string` | Last-update timestamp in canonical ISO-8601 UTC format. |
| `metadata` | `TMetadata` | Mutable live metadata. Direct changes do not automatically validate or update timestamps. |
| `settings` | `TSettings` | Mutable live settings. Direct changes do not automatically validate or update timestamps. |

#### Getters

| Getter | Returns | Description |
| --- | --- | --- |
| `category` | `string` | `metadata.category`. |
| `sku` | `string \| undefined` | Optional `metadata.sku`. |
| `type` | `TMetadata["type"]` | Domain-specific metadata type. |
| `status` | `TSettings["status"]` | Current lifecycle status. |
| `visibility` | `TSettings["visibility"]` | Current visibility value. |
| `isRestricted` | `boolean` | `settings.system?.isRestricted ?? false`. |
| `seo` | `string` | SEO description, falling back to `metadata.description.text`. |

#### Setters

Each setter updates `last_update` and returns `this`, unless noted otherwise.

| Method | Signature | Description |
| --- | --- | --- |
| `setName` | `(name: string): this` | Set the name and regenerate the slug. |
| `setCategory` | `(category: string): this` | Set the category. |
| `setSKU` | `(sku?: string): this` | Set the optional SKU code; an omitted or blank value removes it. |
| `setType` | `(type: TMetadata["type"]): this` | Set the domain-specific type. |
| `setDescription` | `(html: string, text: string): this` | Replace the HTML and plain-text descriptions while retaining the SEO value. |
| `setDescriptionText` | `(text: string): this` | Replace the plain-text description. |
| `setDescriptionHTML` | `(html: string): this` | Replace the HTML description. |
| `setDescriptionSEO` | `(seo?: string): this` | Set or remove the SEO description. |
| `setPhotos` | `(photos: readonly string[]): this` | Replace photos with a validated copy of the supplied non-empty strings. |
| `setStatus` | `(status: TSettings["status"]): this` | Set the lifecycle status. |
| `setVisibility` | `(visibility: TSettings["visibility"]): this` | Set the visibility value. |
| `setRestricted` | `(isRestricted: boolean): this` | Set the restriction flag without changing the expiry value. |
| `setRestrictedUntil` | `(restrictedUntil?: string): this` | Set or clear the optional expiry timestamp. A supplied value must use canonical ISO-8601 UTC format. |

#### Updates and lifecycle

| Method | Signature | Description |
| --- | --- | --- |
| `update` | `(update: MajikSKUUpdate<TMetadata, TSettings>): this` | Apply an allowed shallow patch to `name`, `slug`, `metadata`, and/or `settings`, validate the resulting SKU, and roll back the update if validation fails. A changed name regenerates the slug when no slug is supplied. |
| `updateMetadata` | `(metadata: Partial<TMetadata>): this` | Shallow-merge metadata and validate the result. |
| `updateSettings` | `(settings: Partial<TSettings>): this` | Shallow-merge settings and validate the result. |
| `restrict` | `(restrictedUntil?: string): this` | Mark the SKU restricted, optionally with a canonical UTC expiry. When no expiry is supplied, any previous expiry is removed. |
| `unrestrict` | `(): this` | Clear the restriction flag and remove the expiry. |
| `touch` | `(): this` | Update `last_update` without changing other fields. |

Metadata and settings patches are shallow. For example, supplying a new `description` object replaces the previous description object rather than merging its nested fields.

#### Validation

| Method | Signature | Description |
| --- | --- | --- |
| `validateBase` | `(): MajikSKUValidationResult` | Validate common SKU fields and return issues without throwing. |
| `validateSelf` | `(): MajikSKUValidationResult` | Validation extension point. The default implementation calls `validateBase()`. Subclasses should add domain checks and combine them with `super.validateSelf()`. |
| `assertValid` | `(): this` | Validate the complete SKU and return the instance when valid. Throws `MajikSKUValidationError` otherwise. |

#### Serialization

| Method | Signature | Description |
| --- | --- | --- |
| `toBaseJSON` | `(): MajikSKUBaseJSON<TMetadata, TSettings, TId>` | Return the versioned common JSON envelope. |
| `toJSON` | `(): MajikSKUBaseJSON<TMetadata, TSettings, TId>` | Return a bounded own-data projection of the common fields by default. Override in a subclass to add domain fields. |
| `serialize` | `(space?: string \| number): string` | Run full SKU validation, safely project the overridable `toJSON()` result, and return bounded JSON text. |

`toBaseJSON()` returns a newly created, frozen outer object. Its `metadata` and `settings` values are the original live references, not deep copies. The TypeScript type marks those nested values readonly, but runtime nested objects are not frozen. The inherited `toJSON()` validates the common/base fields and creates a bounded projection using own enumerable data properties; it does not invoke nested getters or custom `toJSON()` hooks. `serialize()` calls full `assertValid()` (including subclass validation) before safely serializing the result of `toJSON()`. A subclass override of `toJSON()` is trusted code, although its returned data is still bounded by `serialize()`.

### `MajikSKURecord<TMetadata, TSettings, TId>`

Concrete implementation of `MajikSKU` for applications that need a generic SKU record without creating a subclass.

`SKU` is an exported alias for this class.

Constructor:

~~~ts
new MajikSKURecord(init: MajikSKUInit<TMetadata, TSettings, TId>)
~~~

### `createMajikSKU(input)` / `createSKU(input)`

Create a ready-to-use `MajikSKURecord` from a compact input. `createSKU` is an alias of `createMajikSKU`.

Required fields:

- `id`: caller-generated string identifier.
- `name`: display name.
- `category`: category name.
- `type`: domain-specific type string.

Optional fields:

| Field | Type | Default |
| --- | --- | --- |
| `sku` | `string` | Not set |
| `description` | `string \| MajikSKUDescription` | Plain-text description defaults to `name` |
| `photos` | `readonly string[]` | Not set |
| `status` | `string` | `"draft"` |
| `visibility` | `string` | `"private"` |
| `system` | `MajikSKUSystemSettings` | Not set |
| `slug` | `string` | Generated from `name` |
| `timestamp` | `string` | Current ISO-8601 UTC time |
| `last_update` | `string` | Same value as `timestamp` |

## Contracts and types

### `MajikSKUBaseMetadata<TType = string>`

Required metadata shared by SKU domains.

| Field | Type | Description |
| --- | --- | --- |
| `category` | `string` | Category of the SKU. |
| `type` | `TType` | Domain-specific type. |
| `description` | `MajikSKUDescription` | Plain-text description and optional HTML/SEO values. |
| `sku` | `string` (optional) | Optional external catalog code. |
| `photos` | `readonly string[]` (optional) | Optional photo URLs or paths. |

### `MajikSKUDescription`

- `text: string` — required plain-text description.
- `html?: string` — optional HTML description.
- `seo?: string` — optional SEO description. The `seo` getter falls back to `text`.

### `MajikSKUSettings<TStatus = string, TVisibility = string>`

Common lifecycle and visibility values:

- `status: TStatus`
- `visibility: TVisibility`
- `system?: MajikSKUSystemSettings`

### `MajikSKUSystemSettings`

- `isRestricted: boolean` — whether the SKU is restricted.
- `restrictedUntil?: string` — optional canonical ISO-8601 UTC expiry.

### `MajikSKUInit<TMetadata, TSettings, TId>`

Complete values for constructing a subclass:

- `id: TId`
- `name: string`
- `metadata: TMetadata`
- `settings: TSettings`
- `slug?: string`
- `timestamp?: string`
- `last_update?: string`

The caller owns ID generation. When `slug` is omitted, the base class derives it from the name. Timestamps default to the current ISO timestamp and the creation timestamp respectively.

### `MajikSKUUpdate<TMetadata, TSettings>`

A shallow patch with optional `name`, `slug`, `metadata`, and `settings` values. It does not update the ID or creation timestamp.

### `CreateMajikSKUInput<TId = string>`

Compact input accepted by the `createSKU()` and `createMajikSKU()` factories. It contains the required `id`, `name`, `category`, and `type` fields, plus the optional fields described in the factory section.

### Serialization types

- `MAJIK_SKU_BASE_SCHEMA_VERSION` — current version number of the common base JSON envelope (`1`).
- `MajikSKUDeepReadonly<T>` — recursively readonly TypeScript view of a value.
- `MajikSKUBaseJSON<TMetadata, TSettings, TId>` — readonly common JSON projection returned by `toBaseJSON()` and the default `toJSON()`.

The base schema version describes only the common envelope. A concrete domain is responsible for versioning and migrating its own serialized fields.

### Identifier types

- `Brand<TValue, TBrand>` — compile-time-only branded type helper.
- `MajikSKUId<TKind = "MajikSKU">` — branded string identifier alias. Applications may use their own ID type instead.

## Validation API

### `MAJIK_SKU_VALIDATION_CODES`

Frozen object containing stable error codes:

| Key | Code |
| --- | --- |
| `idRequired` | `majik-sku.id.required` |
| `nameRequired` | `majik-sku.name.required` |
| `slugRequired` | `majik-sku.slug.required` |
| `timestampInvalid` | `majik-sku.timestamp.invalid` |
| `lastUpdateInvalid` | `majik-sku.last_update.invalid` |
| `metadataInvalid` | `majik-sku.metadata.invalid` |
| `categoryRequired` | `majik-sku.metadata.category.required` |
| `typeRequired` | `majik-sku.metadata.type.required` |
| `skuInvalid` | `majik-sku.metadata.sku.invalid` |
| `descriptionInvalid` | `majik-sku.metadata.description.invalid` |
| `descriptionTextRequired` | `majik-sku.metadata.description.text.required` |
| `descriptionHtmlInvalid` | `majik-sku.metadata.description.html.invalid` |
| `descriptionSeoInvalid` | `majik-sku.metadata.description.seo.invalid` |
| `photosInvalid` | `majik-sku.metadata.photos.invalid` |
| `photoInvalid` | `majik-sku.metadata.photos.item.invalid` |
| `settingsInvalid` | `majik-sku.settings.invalid` |
| `statusRequired` | `majik-sku.settings.status.required` |
| `visibilityRequired` | `majik-sku.settings.visibility.required` |
| `systemSettingsInvalid` | `majik-sku.settings.system.invalid` |
| `restrictedFlagInvalid` | `majik-sku.settings.system.isRestricted.invalid` |
| `restrictedUntilInvalid` | `majik-sku.settings.system.restrictedUntil.invalid` |
| `limitExceeded` | `majik-sku.limit.exceeded` |
| `dataInvalid` | `majik-sku.data.invalid` |

### `MajikSKUValidationCode`

Union of the string values in `MAJIK_SKU_VALIDATION_CODES`.

### `MajikSKUValidationIssue`

One issue with three fields:

- `code: string` — stable machine-readable code.
- `field: string` — field path, such as `metadata.description.text`.
- `message: string` — human-readable explanation.

### `MajikSKUValidationResult`

Immutable validation snapshot:

- `valid: boolean` — true when there are no issues.
- `issues: readonly MajikSKUValidationIssue[]` — frozen issues in evaluation order.
- `MajikSKUValidationResult.combine(...results)` — combine multiple results in argument order without modifying the source results.

### `MajikSKUValidationError`

Error thrown by `assertValid()` and invalid construction. It exposes:

- `result: MajikSKUValidationResult` — complete validation result.
- `issues: readonly MajikSKUValidationIssue[]` — shortcut to `result.issues`.
- `message` — issue field paths and messages joined into a readable string.

## Capability API

Import these exports from `@thezelijah/majik-sku/capabilities` or the package root.

### `MajikSKUCapability<TConfig, TKey>`

Descriptor interface for an optional capability:

- `key: TKey` — required, non-empty, trimmed, stable key of no more than 128 Unicode code points. Use a namespace that belongs to your own application, such as `example.product.inventory`.
- `config?: TConfig` — optional configuration.

A concrete capability can extend this interface with its own typed fields and methods.

### `MajikSKUCapabilityForKey<TCapability, TKey>`

Type helper that narrows a capability union to the member whose `key` matches `TKey`. A registry with a broad capability type retains that broader type.

### `MajikSKUCapabilityRegistry<TCapability>`

Registry for capabilities owned by a concrete SKU domain.

| Member | Signature | Description |
| --- | --- | --- |
| `size` | `number` | Number of registered capabilities. |
| `register` | `(capability: TCapability): this` | Add a capability. Duplicate keys and invalid keys throw. |
| `get` | `(key): CapabilityForKey \| undefined` | Return the capability for a key, when present. |
| `has` | `(key): boolean` | Check whether a key is registered. |
| `unregister` | `(key): boolean` | Remove a capability; returns false when the key is absent. |
| `list` | `(): readonly TCapability[]` | Return a frozen insertion-ordered array of capability references. |
| `clear` | `(): void` | Remove all registered capabilities. |

Registration requires `key` to be an own data property and applies bounded-data checks to an optional `config` value (including accessor, cycle, depth, property-count, and payload-size checks). The registry retains the original capability object reference; it does not clone or freeze the object or validate the domain-specific meaning of its fields. The concrete SKU domain owns those concerns.

## Utility functions

These utilities are exported from the package root.

| Function | Description |
| --- | --- |
| `assertNonEmptyString(value, fieldName)` | Trim and return a required string. Throws `TypeError` for an empty or whitespace-only value. |
| `isNonEmptyString(value)` | Type guard that checks whether an unknown value is a non-empty string. |
| `isPlainRecord(value)` | Type guard for plain objects; excludes arrays and class instances. |
| `copyRecord(value)` | Return a shallow copy of a plain record's own enumerable data properties. Accessors and records with more than 512 own properties are rejected. |
| `slugify(value)` | Create a URL-friendly slug while preserving Unicode letters and numbers. Throws when the value contains no letters or numbers. |
| `isValidISODateString(value)` | Check that a string is an exact `Date#toISOString()`-style UTC timestamp. |

### Advanced data and security helpers

The package root also currently re-exports the following lower-level helpers from its utility barrel. They are available from `@thezelijah/majik-sku`; they are not all part of the focused `@thezelijah/majik-sku/majik-sku` subpath.

| Export | Signature | Description |
| --- | --- | --- |
| `countCodePoints` | `(value: string, stopAfter?: number): number` | Count Unicode code points. `stopAfter` allows the count to stop once it exceeds a caller-supplied bound. |
| `isWithinCharacterLimit` | `(value: string, maximum: number): boolean` | Check a string against a Unicode code-point limit. |
| `utf8ByteLength` | `(value: string): number` | Calculate the UTF-8 byte length of a string. |
| `assertSafeDataGraph` | `(value: unknown, fieldName?: string): void` | Validate that a value graph can be safely projected within the package's supported data and resource constraints. Throws when it cannot. |
| `createSafeDataProjection` | `(value: unknown, fieldName?: string): unknown` | Create a bounded JSON-compatible projection using own enumerable data properties. Accessors and unsupported or oversized data are rejected. |
| `safeJsonStringify` | `(value: unknown, fieldName?: string, space?: string \| number): string` | Safely project and serialize a value to JSON text, enforcing the aggregate output limit. |

`MAJIK_SKU_SECURITY_LIMITS` is also exported from the package root and the `@thezelijah/majik-sku/majik-sku` subpath. It exposes the frozen set of current runtime limits; see the [Security Policy](./SECURITY.md) for their values and semantics.

These are advanced utilities. Most consumers should prefer SKU instance methods such as `validateBase()`, `assertValid()`, `toJSON()`, and `serialize()`.

## Usage guidance

- Use the package root or documented subpath exports. Do not import from `src/core`.
- IDs are supplied by the caller.
- Metadata and settings remain mutable on live instances. Prefer the setters or update methods when you need timestamp updates and validation.
- Updates merge only one level deep.
- Add domain-specific validation and serialization in subclasses.
- Use `toJSON()` for the default bounded JSON projection; use `serialize()` when you need full validation plus safe JSON text. `toBaseJSON()` is a live-reference view, not a serialization boundary.
- Use `MajikMoney` from `@thezelijah/majik-money` for monetary values in domain extensions.
- The package does not currently expose a command-line executable; see the [CLI README](./CLI_README.md).
