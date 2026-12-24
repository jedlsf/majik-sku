import type { MajikSKUBaseMetadata } from "./majik-sku-metadata.js";
import type { MajikSKUSettings } from "./majik-sku-settings.js";

/** ID generation is owned by the concrete domain or factory. */
export interface MajikSKUInit<
  TMetadata extends MajikSKUBaseMetadata,
  TSettings extends MajikSKUSettings,
  TId extends string
> {
  id: TId;
  name: string;
  metadata: TMetadata;
  settings: TSettings;
  slug?: string;
  timestamp?: string;
  last_update?: string;
}
