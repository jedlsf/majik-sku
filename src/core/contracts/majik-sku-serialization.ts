import type { MajikSKUBaseMetadata } from "./majik-sku-metadata.js";
import type { MajikSKUSettings } from "./majik-sku-settings.js";

/** Current version of the shared MajikSKU base JSON contract. */
export const MAJIK_SKU_BASE_SCHEMA_VERSION = 1 as const;

/** Recursively marks object properties and array elements as readonly. */
export type MajikSKUDeepReadonly<T> = T extends (...args: infer TArgs) => infer TResult
  ? (...args: TArgs) => TResult
  : T extends readonly unknown[]
    ? { readonly [TKey in keyof T]: MajikSKUDeepReadonly<T[TKey]> }
    : T extends object
      ? { readonly [TKey in keyof T]: MajikSKUDeepReadonly<T[TKey]> }
      : T;

/**
 * Readonly shared JSON envelope. Subclasses extend it with their own
 * domain-specific payload and versioning policy.
 */
export interface MajikSKUBaseJSON<
  TMetadata extends MajikSKUBaseMetadata,
  TSettings extends MajikSKUSettings,
  TId extends string
> {
  /** Version of the shared base envelope, independent of a domain schema. */
  readonly baseSchemaVersion: typeof MAJIK_SKU_BASE_SCHEMA_VERSION;
  /** Runtime name of the concrete SKU class. */
  readonly __type: string;
  /** Identifies this projection as the serialized JSON form. */
  readonly __object: "json";
  /** Stable identifier supplied by the owning domain. */
  readonly id: TId;
  /** URL-friendly SKU name. */
  readonly slug: string;
  /** Display name of the SKU. */
  readonly name: string;
  /** Category copied from the SKU metadata. */
  readonly category: string;
  /** Domain-specific type copied from the SKU metadata. */
  readonly type: TMetadata["type"];
  /** Lifecycle status copied from the SKU settings. */
  readonly status: TSettings["status"];
  /** Creation time in canonical ISO-8601 UTC format. */
  readonly timestamp: string;
  /** Most recent update time in canonical ISO-8601 UTC format. */
  readonly last_update: string;
  /** Readonly TypeScript view of the metadata reference. */
  readonly metadata: MajikSKUDeepReadonly<TMetadata>;
  /** Readonly TypeScript view of the settings reference. */
  readonly settings: MajikSKUDeepReadonly<TSettings>;
}
