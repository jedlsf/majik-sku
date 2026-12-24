export interface MajikSKUSystemSettings {
  isRestricted: boolean;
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
  status: TStatus;
  visibility: TVisibility;
  system?: MajikSKUSystemSettings;
}
