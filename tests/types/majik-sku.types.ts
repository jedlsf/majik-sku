import type {
  MajikSKU,
  MajikSKUBaseMetadata,
  MajikSKUSettings
} from "../../src/index.js";

type State = "draft" | "active";
type Visibility = "public" | "private";

interface ExtendedMetadata extends MajikSKUBaseMetadata<"product" | "service"> {
  region: "global" | "local";
  features: readonly string[];
}
interface ExtendedSettings extends MajikSKUSettings<State, Visibility> {
  approvalRequired: boolean;
}

declare const sku: MajikSKU<ExtendedMetadata, ExtendedSettings, "product-id">;
const region: "global" | "local" = sku.metadata.region;
const featureCount: number = sku.metadata.features.length;
const type: "product" | "service" = sku.type;
sku.setStatus("active");
sku.setVisibility("public");

// @ts-expect-error: status must come from the subclass's literal union.
sku.setStatus("suspended");

// @ts-expect-error: ID must retain the subclass's literal identity.
const invalidId: "subscription-id" = sku.id;

void region;
void featureCount;
void type;
void invalidId;
