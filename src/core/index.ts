export { MajikSKU } from "./majik-sku.js";
export { MajikSKURecord, createMajikSKU } from "./majik-sku-record.js";
export { MajikSKUCapabilityRegistry } from "./capabilities/index.js";
export { MAJIK_SKU_BASE_SCHEMA_VERSION } from "./contracts/index.js";
export type {
  CreateMajikSKUInput,
  MajikSKUBaseJSON,
  MajikSKUBaseMetadata,
  MajikSKUDeepReadonly,
  MajikSKUCapability,
  MajikSKUCapabilityForKey,
  MajikSKUDescription,
  MajikSKUInit,
  MajikSKUSettings,
  MajikSKUUpdate,
  MajikSKUSystemSettings
} from "./contracts/index.js";
export type { Brand, MajikSKUId } from "./types/index.js";
export {
  MAJIK_SKU_VALIDATION_CODES,
  MajikSKUValidationError,
  MajikSKUValidationResult
} from "./validation/index.js";
export type {
  MajikSKUValidationCode,
  MajikSKUValidationIssue
} from "./validation/index.js";
export * from "./utils/index.js";

export { MAJIK_SKU_SECURITY_LIMITS, countCodePoints, isWithinCharacterLimit, utf8ByteLength } from "./security/limits.js";
