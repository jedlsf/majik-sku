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
  readonly name?: string;
  readonly slug?: string;
  readonly metadata?: Partial<TMetadata>;
  readonly settings?: Partial<TSettings>;
}

/**
 * Minimal input for a ready-to-use, generic SKU record.
 * IDs are intentionally caller-supplied; concrete domains own ID allocation.
 */
export interface CreateMajikSKUInput<TId extends string = string> {
  readonly id: TId;
  readonly name: string;
  readonly category: string;
  readonly type: string;
  readonly sku?: string;
  readonly description?: string | MajikSKUDescription;
  readonly photos?: readonly string[];
  readonly status?: string;
  readonly visibility?: string;
  readonly system?: MajikSKUSystemSettings;
  readonly slug?: string;
  readonly timestamp?: string;
  readonly last_update?: string;
}
