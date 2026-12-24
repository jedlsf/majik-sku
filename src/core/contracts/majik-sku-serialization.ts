import type { MajikSKUBaseMetadata } from "./majik-sku-metadata.js";
import type { MajikSKUSettings } from "./majik-sku-settings.js";

/** Current version of the shared MajikSKU base JSON contract. */
export const MAJIK_SKU_BASE_SCHEMA_VERSION = 1 as const;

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
  readonly baseSchemaVersion: typeof MAJIK_SKU_BASE_SCHEMA_VERSION;
  readonly __type: string;
  readonly __object: "json";
  readonly id: TId;
  readonly slug: string;
  readonly name: string;
  readonly category: string;
  readonly type: TMetadata["type"];
  readonly status: TSettings["status"];
  readonly timestamp: string;
  readonly last_update: string;
  readonly metadata: MajikSKUDeepReadonly<TMetadata>;
  readonly settings: MajikSKUDeepReadonly<TSettings>;
}
