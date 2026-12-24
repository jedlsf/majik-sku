import { MAJIK_SKU_SECURITY_LIMITS, isWithinCharacterLimit } from "../security/limits.js";
import { assertSafeDataGraph, freezeClassApi } from "../security/safe-data.js";
import type {
  MajikSKUCapability,
  MajikSKUCapabilityForKey
} from "../contracts/majik-sku-capability.js";

function assertCapabilityKey(value: unknown): asserts value is string {
  if (typeof value !== "string" || value.length === 0 || !isWithinCharacterLimit(value, MAJIK_SKU_SECURITY_LIMITS.capabilityKeyLength) || value.trim() !== value) {
    throw new TypeError("capability key must be a non-empty, trimmed string no longer than " + MAJIK_SKU_SECURITY_LIMITS.capabilityKeyLength + " characters.");
  }
}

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
  readonly #registered = new Map<string, TCapability>();

  /** Return the number of capabilities currently registered. */
  get size(): number {
    return this.#registered.size;
  }

  /**
   * Register one capability. Keys must be non-empty and trimmed.
   * Duplicate keys are rejected rather than silently replacing a capability.
   */
  register(capability: TCapability): this {
    if (typeof capability !== "object" || capability === null) {
      throw new TypeError("capability must be an object.");
    }

    let descriptor: PropertyDescriptor | undefined;
    try { descriptor = Object.getOwnPropertyDescriptor(capability, "key"); }
    catch { throw new TypeError("capability.key cannot be inspected safely."); }
    if (descriptor === undefined || !("value" in descriptor)) {
      throw new TypeError("capability.key must be an own data property.");
    }
    const key: unknown = descriptor.value;
    assertCapabilityKey(key);

    let configDescriptor: PropertyDescriptor | undefined;
    try { configDescriptor = Object.getOwnPropertyDescriptor(capability, "config"); }
    catch { throw new TypeError("capability.config cannot be inspected safely."); }
    if (configDescriptor !== undefined) {
      if (!("value" in configDescriptor)) throw new TypeError("capability.config must be a data property.");
      if (configDescriptor.value !== undefined) assertSafeDataGraph(configDescriptor.value, "capability.config");
    }

    if (this.#registered.has(key)) {
      throw new Error("Capability '" + key + "' is already registered.");
    }
    if (this.#registered.size >= MAJIK_SKU_SECURITY_LIMITS.capabilityRegistrations) {
      throw new RangeError("A capability registry cannot contain more than " + MAJIK_SKU_SECURITY_LIMITS.capabilityRegistrations + " registrations.");
    }

    this.#registered.set(key, capability);
    return this;
  }

  /** Return the capability registered for a key, if present. */
  get<TKey extends TCapability["key"]>(
    key: TKey
  ): MajikSKUCapabilityForKey<TCapability, TKey> | undefined {
    assertCapabilityKey(key);
    return this.#registered.get(key) as
      | MajikSKUCapabilityForKey<TCapability, TKey>
      | undefined;
  }

  /** Check whether a key is currently registered. */
  has(key: TCapability["key"]): boolean {
    assertCapabilityKey(key);
    return this.#registered.has(key);
  }

  /** Remove one capability. Returns false when the key is not registered. */
  unregister(key: TCapability["key"]): boolean {
    assertCapabilityKey(key);
    return this.#registered.delete(key);
  }

  /**
   * Return a frozen, insertion-ordered snapshot of registered capability
   * references. The capability objects themselves remain domain-owned.
   */
  list(): readonly TCapability[] {
    return Object.freeze(Array.from(this.#registered.values()));
  }

  /** Remove every registered capability. */
  clear(): void {
    this.#registered.clear();
  }
}

freezeClassApi(MajikSKUCapabilityRegistry);
