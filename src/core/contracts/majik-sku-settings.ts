/** Common system flags that control whether a SKU is restricted. */
export interface MajikSKUSystemSettings {
  /** Whether the SKU is marked as restricted. */
  isRestricted: boolean;
  /** Optional restriction expiry in canonical ISO-8601 UTC format. */
  restrictedUntil?: string;
}

/**
 * Generic status and visibility preserve each consuming domain's literal
 * unions while allowing domain-specific settings to be added.
 */
export interface MajikSKUSettings<
  TStatus extends string = string,
  TVisibility extends string = string
> {
  /** Current lifecycle state, defined by the consuming domain. */
  status: TStatus;
  /** Visibility state, defined by the consuming domain. */
  visibility: TVisibility;
  /** Optional common restriction flags. */
  system?: MajikSKUSystemSettings;
}
