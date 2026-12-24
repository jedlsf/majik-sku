export interface MajikSKUDescription {
  text: string;
  html?: string;
  seo?: string;
}

/**
 * Minimum metadata contract required by MajikSKU. Subclasses extend this
 * with domain-specific inventory, pricing, billing, finance, or ticket data.
 */
export interface MajikSKUBaseMetadata<TType extends string = string> {
  sku?: string;
  category: string;
  type: TType;
  description: MajikSKUDescription;
  photos?: readonly string[];
}
