import type {
  MajikSKUCapability,
  MajikSKUCapabilityForKey
} from "../contracts/majik-sku-capability.js";

/**
 * A standalone registry for optional capabilities owned by a concrete SKU
 * domain. MajikSKU itself does not create or own a registry.
 *
 * Registration preserves capability object references and insertion order.
 * The registry does not clone, freeze, serialize, or validate domain state.
 */
export class MajikSKUCapabilityRegistry<
  TCapability extends MajikSKUCapability = MajikSKUCapability
> {
  /** Insertion-ordered storage keyed by each capability's stable key. */
  private readonly registered = new Map<string, TCapability>();

  /** Return the number of capabilities currently registered. */
  get size(): number {
    return this.registered.size;
  }

  /**
   * Register one capability. Keys must be non-empty and trimmed.
   * Duplicate keys are rejected rather than silently replacing a capability.
   */
  register(capability: TCapability): this {
    if (typeof capability !== "object" || capability === null) {
      throw new TypeError("capability must be an object.");
    }

    const key: unknown = capability.key;
    if (
      typeof key !== "string" ||
      key.trim().length === 0 ||
      key !== key.trim()
    ) {
      throw new TypeError("capability.key must be a non-empty, trimmed string.");
    }

    if (this.registered.has(key)) {
      throw new Error("Capability '" + key + "' is already registered.");
    }

    this.registered.set(key, capability);
    return this;
  }

  /** Return the capability registered for a key, if present. */
  get<TKey extends TCapability["key"]>(
    key: TKey
  ): MajikSKUCapabilityForKey<TCapability, TKey> | undefined {
    return this.registered.get(key) as
      | MajikSKUCapabilityForKey<TCapability, TKey>
      | undefined;
  }

  /** Check whether a key is currently registered. */
  has(key: TCapability["key"]): boolean {
    return this.registered.has(key);
  }

  /** Remove one capability. Returns false when the key is not registered. */
  unregister(key: TCapability["key"]): boolean {
    return this.registered.delete(key);
  }

  /**
   * Return a frozen, insertion-ordered snapshot of registered capability
   * references. The capability objects themselves remain domain-owned.
   */
  list(): readonly TCapability[] {
    return Object.freeze(Array.from(this.registered.values()));
  }

  /** Remove every registered capability. */
  clear(): void {
    this.registered.clear();
  }
}
