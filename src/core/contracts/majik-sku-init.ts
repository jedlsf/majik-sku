import type { MajikSKUBaseMetadata } from "./majik-sku-metadata.js";
import type { MajikSKUSettings } from "./majik-sku-settings.js";

/**
 * Complete values required to initialize a SKU instance.
 * ID generation is owned by the concrete domain or factory.
 */
export interface MajikSKUInit<
  TMetadata extends MajikSKUBaseMetadata,
  TSettings extends MajikSKUSettings,
  TId extends string
> {
  /** Caller-generated identifier; MajikSKU does not allocate IDs. */
  id: TId;
  /** Display name for the SKU. */
  name: string;
  /** Domain metadata, including the required common metadata fields. */
  metadata: TMetadata;
  /** Lifecycle, visibility, and optional system settings. */
  settings: TSettings;
  /** Optional URL-friendly name; generated from `name` when omitted. */
  slug?: string;
  /** Optional creation timestamp in canonical ISO-8601 UTC format. */
  timestamp?: string;
  /** Optional last-update timestamp; defaults to `timestamp`. */
  last_update?: string;
}
