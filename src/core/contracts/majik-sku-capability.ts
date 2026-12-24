/**
 * Stable identifier for optional behavior composed with an SKU.
 * Capability implementations own their own typed configuration and state.
 */
export interface MajikSKUCapability<TConfig = unknown> {
  readonly key: string;
  readonly config?: TConfig;
}
