/**
 * Focused public facade for the shared SKU model.
 *
 * Import from "@thezelijah/majik-sku/majik-sku" when you only need the SKU
 * domain API. Internal src/core paths are deliberately not public imports.
 */
export { MajikSKU } from "./core/majik-sku.js";
export {
  MajikSKURecord,
  MajikSKURecord as SKU,
  createMajikSKU,
  createMajikSKU as createSKU
} from "./core/majik-sku-record.js";
export { MAJIK_SKU_BASE_SCHEMA_VERSION } from "./core/contracts/index.js";
export type {
  CreateMajikSKUInput,
  MajikSKUBaseJSON,
  MajikSKUBaseMetadata,
  MajikSKUDeepReadonly,
  MajikSKUDescription,
  MajikSKUInit,
  MajikSKUSettings,
  MajikSKUSystemSettings,
  MajikSKUUpdate
} from "./core/contracts/index.js";
export {
  MAJIK_SKU_VALIDATION_CODES,
  MajikSKUValidationError,
  MajikSKUValidationResult
} from "./core/validation/index.js";
export type {
  MajikSKUValidationCode,
  MajikSKUValidationIssue
} from "./core/validation/index.js";
export type { Brand, MajikSKUId } from "./core/types/index.js";

export { MAJIK_SKU_SECURITY_LIMITS } from "./core/security/limits.js";
