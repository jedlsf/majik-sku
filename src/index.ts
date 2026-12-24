/** Package root facade; consumers should not deep-import internal core paths. */
export * from "./majik-sku.js";
export type { MajikSKUCapability } from "./core/contracts/majik-sku-capability.js";
export type { Brand, MajikSKUId } from "./core/types/index.js";
export * from "./core/utils/index.js";
