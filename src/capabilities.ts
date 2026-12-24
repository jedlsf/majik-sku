/**
 * Public entry point for optional SKU capability composition.
 *
 * Consumers may import the registry and descriptor types from
 * "@thezelijah/majik-sku/capabilities" without importing internal core paths.
 */
export { MajikSKUCapabilityRegistry } from "./core/capabilities/index.js";
export type {
  MajikSKUCapability,
  MajikSKUCapabilityForKey
} from "./core/capabilities/index.js";
