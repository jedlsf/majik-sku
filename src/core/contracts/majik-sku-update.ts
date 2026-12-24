import type { MajikSKUBaseMetadata, MajikSKUDescription } from "./majik-sku-metadata.js";
import type { MajikSKUSystemSettings, MajikSKUSettings } from "./majik-sku-settings.js";

/**
 * Partial, shallow-merge update for fields owned by the common SKU root.
 * Metadata and settings extensions remain fully typed by the concrete SKU.
 */
export interface MajikSKUUpdate<
  TMetadata extends MajikSKUBaseMetadata,
  TSettings extends MajikSKUSettings
> {
  /** Optional replacement display name; regenerates `slug` when omitted. */
  readonly name?: string;
  /** Optional replacement URL-friendly name. */
  readonly slug?: string;
  /** Shallow-merged metadata fields. */
  readonly metadata?: Partial<TMetadata>;
  /** Shallow-merged settings fields. */
  readonly settings?: Partial<TSettings>;
}

/**
 * Minimal input for a ready-to-use, generic SKU record.
 * IDs are intentionally caller-supplied; concrete domains own ID allocation.
 */
export interface CreateMajikSKUInput<TId extends string = string> {
  /** Caller-generated SKU identifier. */
  readonly id: TId;
  /** Display name of the new SKU. */
  readonly name: string;
  /** Category to assign to the SKU. */
  readonly category: string;
  /** Domain-specific SKU type. */
  readonly type: string;
  /** Optional external stock-keeping code. */
  readonly sku?: string;
  /** Description text or structured plain-text/HTML/SEO values. */
  readonly description?: string | MajikSKUDescription;
  /** Optional photo URLs or paths. */
  readonly photos?: readonly string[];
  /** Initial lifecycle status; defaults to `draft`. */
  readonly status?: string;
  /** Initial visibility; defaults to `private`. */
  readonly visibility?: string;
  /** Optional initial restriction settings. */
  readonly system?: MajikSKUSystemSettings;
  /** Optional slug; generated from the name when omitted. */
  readonly slug?: string;
  /** Optional creation timestamp in canonical ISO-8601 UTC format. */
  readonly timestamp?: string;
  /** Optional last-update timestamp; defaults to the creation timestamp. */
  readonly last_update?: string;
}
