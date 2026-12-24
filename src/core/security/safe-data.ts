import { MAJIK_SKU_SECURITY_LIMITS, utf8ByteLength } from "./limits.js";

/**
 * Create a bounded JSON projection using own data properties only.
 * Class instances are supported through inspectable own enumerable data.
 * Prototype methods/getters, private fields, and custom toJSON hooks are omitted.
 */
export function createSafeDataProjection<TValue>(value: TValue, fieldName = "data"): TValue {
  const ancestors = new WeakSet<object>();

  const project = (current: unknown, depth: number, path: string): unknown => {
    if (current === null || typeof current === "string" || typeof current === "boolean" || typeof current === "undefined") {
      return current;
    }
    if (typeof current === "number") {
      if (!Number.isFinite(current)) throw new TypeError(path + " must contain only finite numbers.");
      return current;
    }
    if (typeof current !== "object") throw new TypeError(path + " contains an unsupported value.");
    if (depth > MAJIK_SKU_SECURITY_LIMITS.objectNesting) {
      throw new TypeError(path + " exceeds the maximum object nesting depth of " + MAJIK_SKU_SECURITY_LIMITS.objectNesting + ".");
    }
    if (ancestors.has(current)) throw new TypeError(path + " contains a circular reference.");

    ancestors.add(current);
    try {
      let isArray = false;
      try {
        isArray = Array.isArray(current);
      } catch {
        throw new TypeError(path + " cannot be inspected safely.");
      }

      let keys: PropertyKey[];
      try {
        keys = Reflect.ownKeys(current);
      } catch {
        throw new TypeError(path + " contains unreadable properties.");
      }

      if (isArray) {
        let lengthDescriptor: PropertyDescriptor | undefined;
        try {
          lengthDescriptor = Object.getOwnPropertyDescriptor(current, "length");
        } catch {
          throw new TypeError(path + " has an unreadable array length.");
        }
        const length = lengthDescriptor?.value;
        if (typeof length !== "number" || !Number.isSafeInteger(length) || length < 0 || length > MAJIK_SKU_SECURITY_LIMITS.objectProperties) {
          throw new TypeError(path + " exceeds the maximum array entry count of " + MAJIK_SKU_SECURITY_LIMITS.objectProperties + ".");
        }
        if (Math.max(0, keys.length - 1) > MAJIK_SKU_SECURITY_LIMITS.objectProperties) {
          throw new TypeError(path + " exceeds the maximum object property count of " + MAJIK_SKU_SECURITY_LIMITS.objectProperties + ".");
        }

        const output: unknown[] = new Array(length);
        Object.defineProperty(output, "toJSON", { value: undefined, enumerable: false, configurable: false, writable: false });
        for (let index = 0; index < length; index += 1) {
          let descriptor: PropertyDescriptor | undefined;
          try {
            descriptor = Object.getOwnPropertyDescriptor(current, String(index));
          } catch {
            throw new TypeError(path + "[" + index + "] cannot be inspected safely.");
          }
          if (descriptor === undefined || !descriptor.enumerable) {
            output[index] = undefined;
          } else if (!("value" in descriptor)) {
            throw new TypeError(path + "[" + index + "] must be a data property.");
          } else {
            output[index] = project(descriptor.value, depth + 1, path + "[" + index + "]");
          }
        }

        for (const key of keys) {
          if (key === "length" || (typeof key === "string" && /^(0|[1-9][0-9]*)$/.test(key) && Number(key) < length)) continue;
          let descriptor: PropertyDescriptor | undefined;
          try {
            descriptor = Object.getOwnPropertyDescriptor(current, key);
          } catch {
            throw new TypeError(path + " contains unreadable properties.");
          }
          if (descriptor?.enumerable) {
            if (!("value" in descriptor)) throw new TypeError(path + "." + String(key) + " must be a data property.");
            if (key !== "toJSON" && typeof key !== "symbol") throw new TypeError(path + "." + key + " is not a supported array property.");
          }
        }
        return output;
      }

      if (keys.length > MAJIK_SKU_SECURITY_LIMITS.objectProperties) {
        throw new TypeError(path + " exceeds the maximum object property count of " + MAJIK_SKU_SECURITY_LIMITS.objectProperties + ".");
      }
      const output: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
      for (const key of keys) {
        let descriptor: PropertyDescriptor | undefined;
        try {
          descriptor = Object.getOwnPropertyDescriptor(current, key);
        } catch {
          throw new TypeError(path + " contains unreadable properties.");
        }
        if (descriptor === undefined || !descriptor.enumerable) continue;
        if (!("value" in descriptor)) throw new TypeError(path + "." + String(key) + " must be a data property.");
        if (typeof key === "symbol" || key === "toJSON") continue;
        output[key] = project(descriptor.value, depth + 1, path + "." + key);
      }
      return output;
    } finally {
      ancestors.delete(current);
    }
  };

  const projection = project(value, 1, fieldName) as TValue;
  let serialized: string | undefined;
  try {
    serialized = JSON.stringify(projection);
  } catch {
    throw new TypeError(fieldName + " could not be serialized safely.");
  }
  if (serialized === undefined) throw new TypeError(fieldName + " must produce JSON data.");
  if (utf8ByteLength(serialized) > MAJIK_SKU_SECURITY_LIMITS.aggregatePayloadBytes) {
    throw new TypeError(fieldName + " exceeds the maximum aggregate payload size of " + MAJIK_SKU_SECURITY_LIMITS.aggregatePayloadBytes + " UTF-8 bytes.");
  }
  return projection;
}

export function assertSafeDataGraph(value: unknown, fieldName = "data"): void {
  createSafeDataProjection(value, fieldName);
}

export function safeJsonStringify(value: unknown, fieldName = "data", space?: string | number): string {
  const projection = createSafeDataProjection(value, fieldName);
  let serialized: string | undefined;
  try {
    serialized = JSON.stringify(projection, null, space);
  } catch {
    throw new TypeError(fieldName + " could not be serialized safely.");
  }
  if (serialized === undefined) throw new TypeError(fieldName + " serialization did not produce JSON text.");
  if (utf8ByteLength(serialized) > MAJIK_SKU_SECURITY_LIMITS.aggregatePayloadBytes) {
    throw new TypeError(fieldName + " exceeds the maximum aggregate payload size of " + MAJIK_SKU_SECURITY_LIMITS.aggregatePayloadBytes + " UTF-8 bytes.");
  }
  return serialized;
}

/** Freeze a class API without freezing instances or subclass prototypes. */
export function freezeClassApi<TConstructor extends Function>(constructor: TConstructor): TConstructor {
  const prototype = (constructor as TConstructor & { prototype: object }).prototype;
  Object.freeze(prototype);
  Object.freeze(constructor);
  return constructor;
}
