/** Human-readable and optional formatted descriptions shared by SKU domains. */
export interface MajikSKUDescription {
  /** Plain-text description used when formatting is not required. */
  text: string;
  /** Optional HTML version for rich presentation. */
  html?: string;
  /** Optional search-engine description; falls back to `text` when omitted. */
  seo?: string;
}

/**
 * Minimum metadata contract required by MajikSKU. Subclasses extend this
 * with domain-specific inventory, pricing, billing, finance, or ticket data.
 */
export interface MajikSKUBaseMetadata<TType extends string = string> {
  /** Optional stock-keeping or external catalog code. */
  sku?: string;
  /** Category used to group or classify this SKU. */
  category: string;
  /** Domain-specific kind of SKU, narrowed by the consuming application. */
  type: TType;
  /** Human-readable description for the SKU. */
  description: MajikSKUDescription;
  /** Optional photo URLs or paths associated with the SKU. */
  photos?: readonly string[];
}
