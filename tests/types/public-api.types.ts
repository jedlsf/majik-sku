import { MajikSKUCapabilityRegistry as RootCapabilityRegistry } from "../../src/index.js";
import {
  MajikSKUCapabilityRegistry,
  type MajikSKUCapability,
  type MajikSKUCapabilityForKey
} from "../../src/capabilities.js";

interface InventoryCapability
  extends MajikSKUCapability<
    { readonly warehouseId: string },
    "majik.product.inventory"
  > {
  readonly availableUnits: number;
}

interface PricingCapability
  extends MajikSKUCapability<
    { readonly priceBookId: string },
    "majik.product.pricing"
  > {
  readonly priceBookId: string;
}

interface LegacyCapability
  extends MajikSKUCapability<{ readonly enabled: boolean }> {
  readonly enabled: boolean;
}

type ProductCapability = InventoryCapability | PricingCapability;

type IsAny<T> = 0 extends (1 & T) ? true : false;
type AssertFalse<T extends false> = T;
type Exact<TActual, TExpected> =
  (<T>() => T extends TActual ? 1 : 2) extends
  (<T>() => T extends TExpected ? 1 : 2)
    ? true
    : false;
type Assert<T extends true> = T;

declare const inventory: InventoryCapability;
declare const pricing: PricingCapability;
declare const legacy: LegacyCapability;

const registry = new MajikSKUCapabilityRegistry<ProductCapability>();
registry.register(inventory).register(pricing);

const inventoryResult = registry.get("majik.product.inventory");
const pricingResult = registry.get("majik.product.pricing");
const inventoryUnits: number | undefined = inventoryResult?.availableUnits;
const legacyRegistry = new MajikSKUCapabilityRegistry<LegacyCapability>();
legacyRegistry.register(legacy);
const legacyResult: LegacyCapability | undefined =
  legacyRegistry.get("legacy.capability");

type InventoryLookupIsExact = Assert<
  Exact<typeof inventoryResult, InventoryCapability | undefined>
>;
type PricingLookupIsExact = Assert<
  Exact<typeof pricingResult, PricingCapability | undefined>
>;
type InventoryLookupIsNotAny = AssertFalse<IsAny<typeof inventoryResult>>;
type LegacyConfigGenericPreserved = Assert<
  Exact<LegacyCapability["config"], { readonly enabled: boolean } | undefined>
>;
type KeyHelperResolvesInventory = Assert<
  Exact<
    MajikSKUCapabilityForKey<ProductCapability, "majik.product.inventory">,
    InventoryCapability
  >
>;

// The root entry point and dedicated capability entry point expose the same
// registry class, preserving the existing root import path.
const rootRegistry: InstanceType<typeof RootCapabilityRegistry<ProductCapability>> =
  new RootCapabilityRegistry<ProductCapability>();
const sameConstructor: typeof MajikSKUCapabilityRegistry = RootCapabilityRegistry;

// @ts-expect-error: a closed registry rejects unknown capability keys.
registry.get("majik.product.shipping");

// @ts-expect-error: a closed registry rejects capability types outside its union.
registry.register({ key: "majik.product.shipping" });

void registry;
void inventoryUnits;
void legacyRegistry;
void legacyResult;
void rootRegistry;
void sameConstructor;
void (false as InventoryLookupIsExact);
void (false as PricingLookupIsExact);
void (false as InventoryLookupIsNotAny);
void (false as LegacyConfigGenericPreserved);
void (false as KeyHelperResolvesInventory);
