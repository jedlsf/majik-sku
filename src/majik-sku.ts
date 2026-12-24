/** Focused public entry point for the abstract root class and contracts. */
export { MajikSKU } from "./core/majik-sku.js";
export type {
  MajikSKUBaseJSON,
  MajikSKUBaseMetadata,
  MajikSKUDescription,
  MajikSKUInit,
  MajikSKUSettings,
  MajikSKUSystemSettings
} from "./core/contracts/index.js";
export { MajikSKUValidationError } from "./core/validation/index.js";
export type { MajikSKUValidationIssue } from "./core/validation/index.js";
