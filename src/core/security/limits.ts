/**
 * Runtime resource limits for untrusted or externally supplied SKU data.
 * Character limits count Unicode code points; byte limits count UTF-8 bytes.
 * The root object is nesting level 1. Array entries count as properties.
 */
export const MAJIK_SKU_SECURITY_LIMITS = Object.freeze({
  idLength: 256,
  nameLength: 512,
  slugLength: 512,
  categoryLength: 256,
  typeLength: 256,
  descriptionTextBytes: 16 * 1024,
  htmlDescriptionBytes: 32 * 1024,
  seoDescriptionLength: 1_024,
  photoEntries: 500,
  photoPathLength: 2_048,
  objectNesting: 32,
  objectProperties: 512,
  aggregatePayloadBytes: 2 * 1024 * 1024,
  capabilityRegistrations: 512,
  capabilityKeyLength: 128,
  validationIssues: 512
} as const);

export function countCodePoints(value: string, stopAfter = Number.MAX_SAFE_INTEGER): number {
  let count = 0;
  for (let index = 0; index < value.length; index += 1) {
    const codeUnit = value.charCodeAt(index);
    if (codeUnit >= 0xd800 && codeUnit <= 0xdbff && index + 1 < value.length) {
      const next = value.charCodeAt(index + 1);
      if (next >= 0xdc00 && next <= 0xdfff) index += 1;
    }
    count += 1;
    if (count > stopAfter) return count;
  }
  return count;
}

export function isWithinCharacterLimit(value: string, maximum: number): boolean {
  return countCodePoints(value, maximum) <= maximum;
}

export function utf8ByteLength(value: string): number {
  let bytes = 0;
  for (let index = 0; index < value.length; index += 1) {
    const codeUnit = value.charCodeAt(index);
    if (codeUnit <= 0x7f) {
      bytes += 1;
    } else if (codeUnit <= 0x7ff) {
      bytes += 2;
    } else if (
      codeUnit >= 0xd800 && codeUnit <= 0xdbff &&
      index + 1 < value.length &&
      value.charCodeAt(index + 1) >= 0xdc00 &&
      value.charCodeAt(index + 1) <= 0xdfff
    ) {
      bytes += 4;
      index += 1;
    } else {
      // Lone UTF-16 surrogates are encoded as the three-byte replacement character.
      bytes += 3;
    }
  }
  return bytes;
}

export function assertCharacterLimit(value: string, maximum: number, fieldName: string): string {
  if (typeof value !== "string" || !isWithinCharacterLimit(value, maximum)) {
    throw new TypeError(fieldName + " must not exceed " + maximum + " characters.");
  }
  return value;
}

export function assertUtf8ByteLimit(value: string, maximum: number, fieldName: string): string {
  if (typeof value !== "string" || value.length > maximum || utf8ByteLength(value) > maximum) {
    throw new TypeError(fieldName + " must not exceed " + maximum + " UTF-8 bytes.");
  }
  return value;
}
