import {
  MAJIK_SKU_VALIDATION_CODES,
  MajikSKU,
  MajikSKUValidationResult,
  MajikSKUCapabilityRegistry,
  isValidISODateString,
  type Brand,
  type MajikSKUBaseMetadata,
  type MajikSKUInit,
  type MajikSKUSettings,
  type MajikSKUValidationCode,
  type MajikSKUValidationIssue,
  type MajikSKUCapability
} from "../../src/index.js";

type State = "draft" | "active";
type Visibility = "public" | "private";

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

type ProductId = Brand<string, "ProductId">;
type SubscriptionId = Brand<string, "SubscriptionId">;

interface ExtendedMetadata extends MajikSKUBaseMetadata<"product" | "service"> {
  region: "global" | "local";
  features: readonly string[];
}

interface ExtendedSettings extends MajikSKUSettings<State, Visibility> {
  approvalRequired: boolean;
}

class TypedProduct extends MajikSKU<ExtendedMetadata, ExtendedSettings, ProductId> {
  override readonly __type = "TypedProduct";

  constructor(id: ProductId) {
    const metadata: ExtendedMetadata = {
      sku: "TYPE-001",
      category: "Typed",
      type: "product",
      description: { text: "Typed product." },
      region: "global",
      features: ["shipping", "tracking"]
    };
    const settings: ExtendedSettings = {
      status: "active",
      visibility: "private",
      approvalRequired: true
    };

    const init: MajikSKUInit<ExtendedMetadata, ExtendedSettings, ProductId> = {
      id,
      name: "Typed Product",
      metadata,
      settings
    };

    super(init);
  }
}

declare const productId: ProductId;
declare const subscriptionId: SubscriptionId;
declare const typedProduct: TypedProduct;
declare const inventoryCapability: InventoryCapability;
declare const pricingCapability: PricingCapability;
declare const legacyCapability: LegacyCapability;

const capabilityRegistry = new MajikSKUCapabilityRegistry<ProductCapability>();
capabilityRegistry.register(inventoryCapability).register(pricingCapability);
const registeredInventory: InventoryCapability | undefined =
  capabilityRegistry.get("majik.product.inventory");
const availableUnits: number | undefined =
  capabilityRegistry.get("majik.product.inventory")?.availableUnits;
const registeredPricing: PricingCapability | undefined =
  capabilityRegistry.get("majik.product.pricing");

const legacyRegistry = new MajikSKUCapabilityRegistry<LegacyCapability>();
legacyRegistry.register(legacyCapability);
const legacyLookup: LegacyCapability | undefined = legacyRegistry.get("legacy.capability");

// @ts-expect-error: closed registries only accept declared capability keys.
capabilityRegistry.get("majik.product.shipping");

// @ts-expect-error: a shipping capability is not part of the product registry.
capabilityRegistry.register({ key: "majik.product.shipping" });


const region: "global" | "local" = typedProduct.metadata.region;
const featureCount: number = typedProduct.metadata.features.length;
const status: State = typedProduct.settings.status;
const id: ProductId = typedProduct.id;
const chainedProduct: TypedProduct = typedProduct
  .setName("Renamed")
  .setSKU("TYPE-002")
  .setStatus("draft")
  .setVisibility("public");
const serialized = typedProduct.toBaseJSON();
const serializedRegion: "global" | "local" = serialized.metadata.region;
const baseValidation: MajikSKUValidationResult = typedProduct.validateBase();
const selfValidation: MajikSKUValidationResult = typedProduct.validateSelf();
const assertedProduct: TypedProduct = typedProduct.assertValid();
const validationCode: "majik-sku.name.required" =
  MAJIK_SKU_VALIDATION_CODES.nameRequired;
const typedValidationCode: MajikSKUValidationCode = validationCode;
const validationIssue: MajikSKUValidationIssue = {
  code: typedValidationCode,
  field: "name",
  message: "must be a non-empty string"
};
const baseSchemaVersion: 1 = serialized.baseSchemaVersion;

// @ts-expect-error: the base projection is readonly at the top level.
serialized.name = "Mutated";

// @ts-expect-error: nested metadata is readonly in the projection.
serialized.metadata.description.text = "Mutated";

// @ts-expect-error: subclass metadata extensions are readonly in the projection.
serialized.metadata.region = "local";

// @ts-expect-error: subclass settings extensions are readonly in the projection.
serialized.settings.approvalRequired = false;
declare const untrustedDate: unknown;
const dateGuardResult: boolean = isValidISODateString(untrustedDate);

// @ts-expect-error: status must come from the subclass's literal union.
typedProduct.setStatus("suspended");

// @ts-expect-error: visibility must come from the subclass's literal union.
typedProduct.setVisibility("internal");

// @ts-expect-error: branded identifiers are not interchangeable across domains.
const invalidId: ProductId = subscriptionId;

// @ts-expect-error: a plain string is not a branded product identifier.
const invalidStringId: ProductId = "product-001";

void productId;
void region;
void featureCount;
void status;
void id;
void chainedProduct;
void serializedRegion;
void baseSchemaVersion;
void baseValidation;
void selfValidation;
void assertedProduct;
void validationCode;
void validationIssue;
void serialized;
void dateGuardResult;
void invalidId;
void invalidStringId;

void capabilityRegistry;
void registeredInventory;
void availableUnits;
void registeredPricing;
void legacyRegistry;
void legacyLookup;
