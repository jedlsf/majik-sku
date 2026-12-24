import type { MajikSKUBaseMetadata } from "./majik-sku-metadata.js";
import type { MajikSKUSettings } from "./majik-sku-settings.js";

/** Shared JSON fields; subclasses extend this for their own domain payload. */
export interface MajikSKUBaseJSON<
  TMetadata extends MajikSKUBaseMetadata,
  TSettings extends MajikSKUSettings,
  TId extends string
> {
  __type: string;
  __object: "json";
  id: TId;
  slug: string;
  name: string;
  category: string;
  type: TMetadata["type"];
  status: TSettings["status"];
  timestamp: string;
  last_update: string;
  metadata: TMetadata;
  settings: TSettings;
}
