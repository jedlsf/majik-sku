/**
 * Describes a capability that a concrete SKU domain may compose.
 *
 * TConfig remains the first generic parameter for compatibility with the
 * original descriptor contract. TKey should be a stable, namespaced key.
 * Capability implementations may add their own typed state and operations.
 */
export interface MajikSKUCapability<TConfig = unknown, TKey extends string = string> {
  /** Stable, namespaced key used to identify this capability. */
  readonly key: TKey;
  /** Optional settings used to configure the capability. */
  readonly config?: TConfig;
}

/**
 * Resolve a registered capability by its literal key.
 *
 * A broad registry retains its broad capability type; registries parameterized
 * with a closed capability union narrow lookups to the matching member.
 */
export type MajikSKUCapabilityForKey<
  TCapability extends MajikSKUCapability,
  TKey extends TCapability["key"]
> = [Extract<TCapability, { readonly key: TKey }>] extends [never]
  ? TCapability
  : Extract<TCapability, { readonly key: TKey }>;
