import {
  SKU,
  createMajikSKU,
  createSKU,
  type CreateMajikSKUInput,
  type MajikSKUBaseMetadata,
  type MajikSKUInit,
  type MajikSKUSettings,
  type MajikSKUUpdate
} from "../../src/majik-sku.js";

type ProductStatus = "draft" | "active";
type ProductVisibility = "public" | "private";
type ProductId = string & { readonly __brand: "ProductId" };

interface ProductMetadata extends MajikSKUBaseMetadata<"physical" | "digital"> {
  stock: number;
}

interface ProductSettings
  extends MajikSKUSettings<ProductStatus, ProductVisibility> {
  warehouseId: string;
}

const quickInput: CreateMajikSKUInput<ProductId> = {
  id: "product-001" as ProductId,
  name: "Quick Product",
  category: "Products",
  type: "physical"
};
const quickProduct = createSKU(quickInput);
const quickProductAlias = createMajikSKU(quickInput);
const productId: ProductId = quickProduct.id;
const quickStatus: string = quickProduct.status;
const quickUpdate: typeof quickProduct = quickProduct
  .update({ name: "Renamed Product", metadata: { sku: "PRD-001" } })
  .updateSettings({ status: "active" })
  .setName("Final Product");

const productInit: MajikSKUInit<ProductMetadata, ProductSettings, ProductId> = {
  id: "product-002" as ProductId,
  name: "Typed Product",
  metadata: {
    category: "Products",
    type: "physical",
    description: { text: "Typed product." },
    stock: 10
  },
  settings: {
    status: "draft",
    visibility: "private",
    warehouseId: "warehouse-001"
  }
};
const product = new SKU<ProductMetadata, ProductSettings, ProductId>(productInit);
const updatedProduct: typeof product = product.update({
  metadata: { stock: 9 },
  settings: { status: "active" }
});
const productMetadata: ProductMetadata = updatedProduct.metadata;
const productSettings: ProductSettings = updatedProduct.settings;
const productJSON = updatedProduct.toJSON();
const serialized: string = updatedProduct.serialize(2);
const updateContract: MajikSKUUpdate<ProductMetadata, ProductSettings> = {
  metadata: { stock: 5 },
  settings: { visibility: "public" }
};

// @ts-expect-error: concrete status unions remain enforced on subclass records.
product.setStatus("archived");

// @ts-expect-error: concrete visibility unions remain enforced on subclass records.
product.setVisibility("internal");

// @ts-expect-error: a plain string cannot be assigned to a branded SKU ID.
const invalidProductId: ProductId = "plain-string";

void productId;
void quickStatus;
void quickUpdate;
void quickProductAlias;
void productMetadata;
void productSettings;
void productJSON;
void serialized;
void updateContract;
void invalidProductId;
