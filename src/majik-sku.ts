/** Focused public entry point for the abstract root class and contracts. */
export { MajikSKU } from "./core/majik-sku.js";
export { MAJIK_SKU_BASE_SCHEMA_VERSION } from "./core/contracts/index.js";
export type {
  MajikSKUBaseJSON,
  MajikSKUBaseMetadata,
  MajikSKUDeepReadonly,
  MajikSKUDescription,
  MajikSKUInit,
  MajikSKUSettings,
  MajikSKUSystemSettings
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
