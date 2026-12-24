import { MAJIK_SKU_BASE_SCHEMA_VERSION } from "./contracts/index.js";
import type {
  MajikSKUBaseJSON,
  MajikSKUBaseMetadata,
  MajikSKUDeepReadonly,
  MajikSKUInit,
  MajikSKUSystemSettings,
  MajikSKUSettings,
  MajikSKUUpdate
} from "./contracts/index.js";
import {
  assertNonEmptyString,
  isNonEmptyString,
  isPlainRecord,
  isValidISODateString,
  slugify
} from "./utils/index.js";
import {
  MAJIK_SKU_SECURITY_LIMITS,
  assertCharacterLimit,
  assertUtf8ByteLimit,
  isWithinCharacterLimit,
  utf8ByteLength
} from "./security/limits.js";
import { assertSafeDataGraph, safeJsonStringify, freezeClassApi } from "./security/safe-data.js";
import {
  MAJIK_SKU_VALIDATION_CODES,
  MajikSKUValidationError,
  MajikSKUValidationResult,
  type MajikSKUValidationCode,
  type MajikSKUValidationIssue
} from "./validation/index.js";

const UNREADABLE_RECORD_VALUE = Symbol("unreadable-record-value");

/**
 * Read an own data property without invoking user-defined getters.
 * Proxies may throw from descriptor traps, so those failures are represented
 * as an unreadable value and handled by the caller as invalid input.
 */
function readOwnDataProperty(record: object, key: string): unknown {
  try {
    const descriptor = Object.getOwnPropertyDescriptor(record, key);
    if (descriptor === undefined) {
      return undefined;
    }
    return "value" in descriptor ? descriptor.value : UNREADABLE_RECORD_VALUE;
  } catch {
    return UNREADABLE_RECORD_VALUE;
  }
}

/** Read a required own data property or reject an accessor/unreadable value. */
function readRequiredOwnDataProperty(record: unknown, key: string): unknown {
  if (typeof record !== "object" || record === null) throw new TypeError(key + " parent must be an object.");
  const value = readOwnDataProperty(record, key);
  if (value === UNREADABLE_RECORD_VALUE || value === undefined) throw new TypeError(key + " must be an own readable data property.");
  return value;
}

/** Check whether a record owns a property without invoking its getter. */
function hasOwnDataProperty(record: object, key: string): boolean {
  try {
    return Object.getOwnPropertyDescriptor(record, key) !== undefined;
  } catch {
    throw new TypeError("Unable to inspect update property: " + key + ".");
  }
}

/**
 * Merge enumerable own data properties only. Accessors and hostile proxy
 * traps are rejected rather than invoked while applying an update.
 */
function mergeOwnDataProperties<TRecord extends object>(
  current: TRecord,
  patch: unknown,
  field: string
): TRecord {
  if (!isPlainRecord(patch)) {
    throw new TypeError(field + " must be a plain object.");
  }

  const merged: Record<PropertyKey, unknown> = {};
  const mergedKeys = new Set<PropertyKey>();

  const copy = (source: object): void => {
    let keys: PropertyKey[];
    try {
      keys = Reflect.ownKeys(source);
    } catch {
      throw new TypeError(field + " contains unreadable properties.");
    }
    if (keys.length > MAJIK_SKU_SECURITY_LIMITS.objectProperties) {
      throw new TypeError(field + " exceeds the maximum property count of " + MAJIK_SKU_SECURITY_LIMITS.objectProperties + ".");
    }

    for (const key of keys) {
      let descriptor: PropertyDescriptor | undefined;
      try {
        descriptor = Object.getOwnPropertyDescriptor(source, key);
      } catch {
        throw new TypeError(field + " contains unreadable properties.");
      }
      if (descriptor === undefined || !descriptor.enumerable) {
        continue;
      }
      if (!("value" in descriptor)) {
        throw new TypeError(field + "." + String(key) + " must be a data property.");
      }
      if (!mergedKeys.has(key)) {
        if (mergedKeys.size >= MAJIK_SKU_SECURITY_LIMITS.objectProperties) {
          throw new TypeError(field + " exceeds the maximum property count of " + MAJIK_SKU_SECURITY_LIMITS.objectProperties + ".");
        }
        mergedKeys.add(key);
      }
      Object.defineProperty(merged, key, {
        value: descriptor.value,
        enumerable: true,
        configurable: true,
        writable: true
      });
    }
  };

  copy(current);
  copy(patch);
  return merged as TRecord;
}

/**
 * Abstract, domain-neutral root for catalogued SKU entities.
 * It owns common identity, metadata, settings, lifecycle, validation, and
 * the base JSON shape. Subclasses own domain behavior and ID allocation.
 */
export abstract class MajikSKU<
  TMetadata extends MajikSKUBaseMetadata = MajikSKUBaseMetadata,
  TSettings extends MajikSKUSettings = MajikSKUSettings,
  TId extends string = string
> {
  /** Runtime name implemented by the concrete SKU class. */
  abstract readonly __type: string;
  /** Marker identifying this live instance as a class object. */
  readonly __object = "class" as const;

  /** Stable identifier supplied by the owning domain. */
  readonly id: TId;
  /** URL-friendly form of the SKU name. */
  slug: string;
  /** Human-readable name of this SKU. */
  name: string;
  /** Creation timestamp in canonical ISO-8601 UTC format. */
  readonly timestamp: string;
  /** Timestamp of the most recent update in canonical ISO-8601 UTC format. */
  last_update: string;
  /** Mutable live metadata; direct changes bypass automatic validation and timestamp updates. */
  metadata: TMetadata;
  /** Mutable live settings; direct changes bypass automatic validation and timestamp updates. */
  settings: TSettings;

  /**
   * Create a SKU from caller-supplied identity, metadata, and settings.
   * The constructor validates only fields owned by the common SKU model; it
   * deliberately does not call subclass validation before subclass setup.
   * @param init Initial values for the SKU.
   * @throws {MajikSKUValidationError} If a common SKU field is invalid.
   */
  protected constructor(init: MajikSKUInit<TMetadata, TSettings, TId>) {
    if (typeof init !== "object" || init === null) throw new TypeError("init must be a readable object.");
    assertSafeDataGraph(init, "init input");
    const id = readOwnDataProperty(init, "id");
    const name = readOwnDataProperty(init, "name");
    const slug = readOwnDataProperty(init, "slug");
    const timestamp = readOwnDataProperty(init, "timestamp");
    const lastUpdate = readOwnDataProperty(init, "last_update");
    const metadata = readOwnDataProperty(init, "metadata");
    const settings = readOwnDataProperty(init, "settings");
    if ([id, name, slug, timestamp, lastUpdate, metadata, settings].includes(UNREADABLE_RECORD_VALUE)) {
      throw new TypeError("init contains an accessor or unreadable property.");
    }
    assertSafeDataGraph({ id, name, slug, timestamp, last_update: lastUpdate, metadata, settings }, "init");

    this.id = (typeof id === "string" && isWithinCharacterLimit(id, MAJIK_SKU_SECURITY_LIMITS.idLength) && isNonEmptyString(id) ? id.trim() : id) as TId;
    this.name = (typeof name === "string" && isWithinCharacterLimit(name, MAJIK_SKU_SECURITY_LIMITS.nameLength) && isNonEmptyString(name) ? name.trim() : name) as string;
    this.slug = typeof slug === "string" && isWithinCharacterLimit(slug, MAJIK_SKU_SECURITY_LIMITS.slugLength) && isNonEmptyString(slug)
      ? slug.trim()
      : typeof this.name === "string" && isWithinCharacterLimit(this.name, MAJIK_SKU_SECURITY_LIMITS.nameLength) && isNonEmptyString(this.name)
        ? slugify(this.name)
        : "";
    this.timestamp = timestamp === undefined ? new Date().toISOString() : timestamp as string;
    this.last_update = lastUpdate === undefined ? this.timestamp : lastUpdate as string;
    this.metadata = metadata as TMetadata;
    this.settings = settings as TSettings;

    const result = this.collectBaseValidationResult();
    if (!result.valid) {
      throw new MajikSKUValidationError(result);
    }
  }

  /** Return the category stored in the SKU metadata. */
  get category(): string {
    return this.metadata.category;
  }

  /** Return the optional external SKU code. */
  get sku(): string | undefined {
    return this.metadata.sku;
  }

  /** Return the domain-specific SKU type. */
  get type(): TMetadata["type"] {
    return this.metadata.type;
  }

  /** Return the current lifecycle status. */
  get status(): TSettings["status"] {
    return this.settings.status;
  }

  /** Return the current visibility setting. */
  get visibility(): TSettings["visibility"] {
    return this.settings.visibility;
  }

  /** Return whether the SKU is currently marked as restricted. */
  get isRestricted(): boolean {
    return this.settings.system?.isRestricted ?? false;
  }

  /** Return the SEO description, falling back to the plain-text description. */
  get seo(): string {
    return this.metadata.description.seo?.trim()
      ? this.metadata.description.seo
      : this.metadata.description.text;
  }

  /** Set the display name, regenerate its slug, and update the timestamp. */
  setName(name: string): this {
    return this.update({ name: assertNonEmptyString(assertCharacterLimit(name, MAJIK_SKU_SECURITY_LIMITS.nameLength, "name"), "name") });
  }

  /** Set the SKU category and update the timestamp. */
  setCategory(category: string): this {
    return this.update({ metadata: { category: assertNonEmptyString(assertCharacterLimit(category, MAJIK_SKU_SECURITY_LIMITS.categoryLength, "category"), "category") } as Partial<TMetadata> });
  }

  /** Set or remove the optional external SKU code. */
  setSKU(sku?: string): this {
    if (typeof sku === "string") assertSafeDataGraph({ sku }, "SKU code");
    if (!isNonEmptyString(sku)) {
      const nextMetadata = mergeOwnDataProperties(this.metadata, {}, "metadata");
      delete nextMetadata.sku;
      assertSafeDataGraph({ metadata: nextMetadata, settings: this.settings }, "SKU update");
      const previousMetadata = this.metadata;
      this.metadata = nextMetadata as TMetadata;
      try { this.assertValid(); } catch (error) { this.metadata = previousMetadata; throw error; }
      this.updateTimestamp();
      return this;
    }
    return this.update({ metadata: { sku: sku.trim() } as Partial<TMetadata> });
  }

  /** Set the domain-specific SKU type and update the timestamp. */
  setType(type: TMetadata["type"]): this {
    return this.update({ metadata: { type: assertNonEmptyString(assertCharacterLimit(type, MAJIK_SKU_SECURITY_LIMITS.typeLength, "type"), "type") as TMetadata["type"] } as Partial<TMetadata> });
  }

  /** Replace the HTML and plain-text descriptions while preserving SEO text. */
  setDescription(html: string, text: string): this {
    const currentDescription = readOwnDataProperty(this.metadata, "description");
    if (!isPlainRecord(currentDescription)) throw new TypeError("metadata.description must be a readable plain object.");
    const nextDescription = mergeOwnDataProperties(currentDescription, {
      html: assertUtf8ByteLimit(html, MAJIK_SKU_SECURITY_LIMITS.htmlDescriptionBytes, "description.html"),
      text: assertUtf8ByteLimit(text, MAJIK_SKU_SECURITY_LIMITS.descriptionTextBytes, "description.text")
    }, "metadata.description");
    return this.update({ metadata: { description: nextDescription } as Partial<TMetadata> });
  }

  /** Set the plain-text description. */
  setDescriptionText(text: string): this {
    const currentDescription = readOwnDataProperty(this.metadata, "description");
    if (!isPlainRecord(currentDescription)) throw new TypeError("metadata.description must be a readable plain object.");
    const nextDescription = mergeOwnDataProperties(currentDescription, {
      text: assertUtf8ByteLimit(text, MAJIK_SKU_SECURITY_LIMITS.descriptionTextBytes, "description.text")
    }, "metadata.description");
    return this.update({ metadata: { description: nextDescription } as Partial<TMetadata> });
  }

  /** Set the HTML description. */
  setDescriptionHTML(html: string): this {
    const currentDescription = readOwnDataProperty(this.metadata, "description");
    if (!isPlainRecord(currentDescription)) throw new TypeError("metadata.description must be a readable plain object.");
    const nextDescription = mergeOwnDataProperties(currentDescription, {
      html: assertUtf8ByteLimit(html, MAJIK_SKU_SECURITY_LIMITS.htmlDescriptionBytes, "description.html")
    }, "metadata.description");
    return this.update({ metadata: { description: nextDescription } as Partial<TMetadata> });
  }

  /** Set or remove the optional SEO description. */
  setDescriptionSEO(seo?: string): this {
    const currentDescription = readOwnDataProperty(this.metadata, "description");
    if (!isPlainRecord(currentDescription)) throw new TypeError("metadata.description must be a readable plain object.");
    let normalizedSEO: string | undefined;
    if (seo !== undefined) {
      const boundedSEO = assertCharacterLimit(seo, MAJIK_SKU_SECURITY_LIMITS.seoDescriptionLength, "description.seo");
      if (boundedSEO.trim().length > 0) normalizedSEO = boundedSEO.trim();
    }
    const nextDescription = mergeOwnDataProperties(currentDescription,
      normalizedSEO === undefined ? {} : { seo: normalizedSEO },
      "metadata.description");
    if (normalizedSEO === undefined) delete nextDescription.seo;
    return this.update({ metadata: { description: nextDescription } as Partial<TMetadata> });
  }

  /** Replace the photo list with a validated copy of the supplied strings. */
  setPhotos(photos: readonly string[]): this {
    if (!Array.isArray(photos)) {
      throw new TypeError("photos must be an array of strings.");
    }
    let photosLength: unknown;
    try { photosLength = Object.getOwnPropertyDescriptor(photos, "length")?.value; }
    catch { throw new TypeError("photos cannot be inspected safely."); }
    if (typeof photosLength !== "number" || !Number.isSafeInteger(photosLength) || photosLength > MAJIK_SKU_SECURITY_LIMITS.photoEntries) {
      throw new RangeError("photos must not contain more than " + MAJIK_SKU_SECURITY_LIMITS.photoEntries + " entries.");
    }
    const normalizedPhotos: string[] = [];
    for (let index = 0; index < photosLength; index += 1) {
      const photo: unknown = readOwnDataProperty(photos, String(index));
      if (photo === UNREADABLE_RECORD_VALUE) throw new TypeError("photos[" + index + "] must be a data property.");
      const boundedPhoto = assertCharacterLimit(
        typeof photo === "string" ? photo : "",
        MAJIK_SKU_SECURITY_LIMITS.photoPathLength,
        "photos[" + index + "]"
      );
      normalizedPhotos.push(assertNonEmptyString(boundedPhoto, "photos[" + index + "]"));
    }
    return this.update({ metadata: { photos: normalizedPhotos } as Partial<TMetadata> });
  }

  /** Set the lifecycle status and update the timestamp. */
  setStatus(status: TSettings["status"]): this {
    return this.update({ settings: { status: assertNonEmptyString(status, "status") as TSettings["status"] } as Partial<TSettings> });
  }

  /** Set the visibility value and update the timestamp. */
  setVisibility(visibility: TSettings["visibility"]): this {
    return this.update({ settings: { visibility: assertNonEmptyString(visibility, "visibility") as TSettings["visibility"] } as Partial<TSettings> });
  }

  /** Set the restriction flag without changing its optional expiry. */
  setRestricted(isRestricted: boolean): this {
    const currentSystem = readOwnDataProperty(this.settings, "system");
    if (currentSystem !== undefined && !isPlainRecord(currentSystem)) throw new TypeError("settings.system must be a readable plain object.");
    const nextSystem = mergeOwnDataProperties(currentSystem === undefined ? {} : currentSystem, { isRestricted }, "settings.system");
    return this.update({ settings: { system: nextSystem } as Partial<TSettings> });
  }

  /** Set or clear the restriction expiry using a canonical UTC timestamp. */
  setRestrictedUntil(restrictedUntil?: string): this {
    if (
      restrictedUntil === undefined ||
      (typeof restrictedUntil === "string" && restrictedUntil.length <= 32 && !isNonEmptyString(restrictedUntil))
    ) {
      const currentSystem = readOwnDataProperty(this.settings, "system");
      if (currentSystem === undefined) { this.updateTimestamp(); return this; }
      if (!isPlainRecord(currentSystem)) throw new TypeError("settings.system must be a readable plain object.");
      const nextSystem = mergeOwnDataProperties(currentSystem, {}, "settings.system");
      delete nextSystem.restrictedUntil;
      return this.update({ settings: { system: nextSystem } as Partial<TSettings> });
    } else {
      if (!isValidISODateString(restrictedUntil)) {
        throw new TypeError("restrictedUntil must be a canonical ISO-8601 UTC timestamp.");
      }
      const currentSystem = readOwnDataProperty(this.settings, "system");
      if (currentSystem !== undefined && !isPlainRecord(currentSystem)) throw new TypeError("settings.system must be a readable plain object.");
      const currentRestricted = currentSystem === undefined ? false : readOwnDataProperty(currentSystem, "isRestricted");
      const nextSystem = mergeOwnDataProperties(currentSystem === undefined ? {} : currentSystem, {
        isRestricted: typeof currentRestricted === "boolean" ? currentRestricted : false,
        restrictedUntil
      }, "settings.system");
      return this.update({ settings: { system: nextSystem } as Partial<TSettings> });
    }
  }

  /**
   * Apply a shallow, typed patch to common fields, metadata, and settings.
   * The update is validated before it is committed; an invalid update restores
   * the previous references and values. Successful updates touch last_update.
   */
  update(update: MajikSKUUpdate<TMetadata, TSettings>): this {
    if (!isPlainRecord(update)) {
      throw new TypeError("update must be a plain object.");
    }

    let updateKeys: PropertyKey[];
    try {
      updateKeys = Reflect.ownKeys(update);
    } catch {
      throw new TypeError("update contains unreadable properties.");
    }
    if (updateKeys.length > 4) throw new TypeError("update exceeds the maximum of four supported fields.");

    const allowedKeys = new Set(["name", "slug", "metadata", "settings"]);
    for (const key of updateKeys) {
      if (typeof key !== "string" || !allowedKeys.has(key)) {
        throw new TypeError("update contains an unsupported field: " + String(key) + ".");
      }
    }

    const hasName = hasOwnDataProperty(update, "name");
    const hasSlug = hasOwnDataProperty(update, "slug");
    const hasMetadata = hasOwnDataProperty(update, "metadata");
    const hasSettings = hasOwnDataProperty(update, "settings");

    if (!hasName && !hasSlug && !hasMetadata && !hasSettings) {
      return this;
    }

    const nameValue = hasName ? readOwnDataProperty(update, "name") : this.name;
    const slugValue = hasSlug ? readOwnDataProperty(update, "slug") : this.slug;
    const metadataPatch = hasMetadata ? readOwnDataProperty(update, "metadata") : undefined;
    const settingsPatch = hasSettings ? readOwnDataProperty(update, "settings") : undefined;

    if (
      nameValue === UNREADABLE_RECORD_VALUE ||
      typeof nameValue !== "string" ||
      !isWithinCharacterLimit(nameValue, MAJIK_SKU_SECURITY_LIMITS.nameLength) ||
      !isNonEmptyString(nameValue)
    ) {
      throw new TypeError("name must be a non-empty string within the configured length limit.");
    }
    if (
      hasSlug && (
        slugValue === UNREADABLE_RECORD_VALUE ||
        typeof slugValue !== "string" ||
        !isWithinCharacterLimit(slugValue, MAJIK_SKU_SECURITY_LIMITS.slugLength) ||
        !isNonEmptyString(slugValue)
      )
    ) {
      throw new TypeError("slug must be a non-empty string within the configured length limit.");
    }
    if (hasMetadata && metadataPatch === UNREADABLE_RECORD_VALUE) {
      throw new TypeError("metadata must be a plain object.");
    }
    if (hasSettings && settingsPatch === UNREADABLE_RECORD_VALUE) {
      throw new TypeError("settings must be a plain object.");
    }

    assertSafeDataGraph({ name: nameValue, slug: slugValue, metadata: metadataPatch, settings: settingsPatch }, "SKU update input");
    const nextName = hasName
      ? assertNonEmptyString(nameValue as string, "name")
      : this.name;
    const nextSlug = hasSlug
      ? assertCharacterLimit(
          assertNonEmptyString(typeof slugValue === "string" ? slugValue : "", "slug"),
          MAJIK_SKU_SECURITY_LIMITS.slugLength,
          "slug"
        )
      : hasName
        ? assertCharacterLimit(slugify(nextName), MAJIK_SKU_SECURITY_LIMITS.slugLength, "slug")
        : this.slug;
    const nextMetadata = hasMetadata
      ? mergeOwnDataProperties(this.metadata, metadataPatch, "metadata")
      : this.metadata;
    const nextSettings = hasSettings
      ? mergeOwnDataProperties(this.settings, settingsPatch, "settings")
      : this.settings;
    assertSafeDataGraph({ metadata: nextMetadata, settings: nextSettings }, "SKU update");

    const previousName = this.name;
    const previousSlug = this.slug;
    const previousMetadata = this.metadata;
    const previousSettings = this.settings;

    this.name = nextName;
    this.slug = nextSlug;
    this.metadata = nextMetadata;
    this.settings = nextSettings;

    try {
      this.assertValid();
    } catch (error) {
      this.name = previousName;
      this.slug = previousSlug;
      this.metadata = previousMetadata;
      this.settings = previousSettings;
      throw error;
    }

    this.updateTimestamp();
    return this;
  }

  /**
   * Shallow-merge a typed metadata patch and validate the resulting SKU.
   * @param metadata Metadata fields to merge into the current metadata.
   * @returns This SKU, allowing the call to be chained.
   */
  updateMetadata(metadata: Partial<TMetadata>): this {
    return this.update({ metadata });
  }

  /**
   * Shallow-merge a typed settings patch and validate the resulting SKU.
   * @param settings Settings fields to merge into the current settings.
   * @returns This SKU, allowing the call to be chained.
   */
  updateSettings(settings: Partial<TSettings>): this {
    return this.update({ settings });
  }

  /**
   * Mark this SKU as restricted, optionally until a canonical UTC timestamp.
   * @param restrictedUntil Optional restriction expiry in Date#toISOString format.
   * @returns This SKU, allowing the call to be chained.
   */
  restrict(restrictedUntil?: string): this {
    if (
      restrictedUntil !== undefined &&
      !isValidISODateString(restrictedUntil)
    ) {
      throw new TypeError("restrictedUntil must be a canonical ISO-8601 UTC timestamp.");
    }

    const currentSystem = readOwnDataProperty(this.settings, "system");
    if (
      currentSystem === UNREADABLE_RECORD_VALUE ||
      (currentSystem !== undefined && !isPlainRecord(currentSystem))
    ) {
      throw new TypeError("settings.system must be a readable plain object.");
    }
    const nextSystem = mergeOwnDataProperties(
      currentSystem === undefined ? {} : currentSystem,
      {
        isRestricted: true,
        ...(restrictedUntil === undefined ? {} : { restrictedUntil })
      },
      "settings.system"
    ) as unknown as MajikSKUSystemSettings;
    if (restrictedUntil === undefined) {
      delete nextSystem.restrictedUntil;
    }

    return this.update({
      settings: { system: nextSystem } as Partial<TSettings>
    });
  }

  /** Clear the restriction flag and remove any restriction expiry timestamp. */
  unrestrict(): this {
    const currentSystem = readOwnDataProperty(this.settings, "system");
    if (
      currentSystem === UNREADABLE_RECORD_VALUE ||
      (currentSystem !== undefined && !isPlainRecord(currentSystem))
    ) {
      throw new TypeError("settings.system must be a readable plain object.");
    }
    const nextSystem = mergeOwnDataProperties(
      currentSystem === undefined ? {} : currentSystem,
      { isRestricted: false },
      "settings.system"
    ) as unknown as MajikSKUSystemSettings;
    delete nextSystem.restrictedUntil;

    return this.update({
      settings: { system: nextSystem } as Partial<TSettings>
    });
  }

  /** Update `last_update` without changing any other SKU field. */
  touch(): this {
    this.updateTimestamp();
    return this;
  }

  /**
   * Validate only the common SKU contract without throwing.
   * @returns The common-field validation result.
   */
  validateBase(): MajikSKUValidationResult {
    return this.collectBaseValidationResult();
  }

  /**
   * Validate the SKU contract. Subclasses can add checks and combine them with
   * `super.validateSelf()` using `MajikSKUValidationResult.combine()`.
   * @returns The validation result for the SKU.
   */
  validateSelf(): MajikSKUValidationResult {
    return this.validateBase();
  }

  /**
   * Validate the complete SKU contract and throw when any issue is present.
   * @returns This SKU when validation succeeds.
   * @throws {MajikSKUValidationError} When one or more validation issues exist.
   */
  assertValid(): this {
    const result = this.validateSelf();
    if (!result.valid) {
      throw new MajikSKUValidationError(result);
    }
    return this;
  }

  /**
   * Return a versioned readonly view of the shared base fields.
   *
   * The outer projection is new and frozen. Metadata and settings deliberately
   * retain their live references; nested values are not cloned or frozen.
   * Subclasses own domain-specific serialization and deserialization.
   */
  toBaseJSON(): MajikSKUBaseJSON<TMetadata, TSettings, TId> {
    const metadata = readRequiredOwnDataProperty(this, "metadata");
    const settings = readRequiredOwnDataProperty(this, "settings");
    const description = readRequiredOwnDataProperty(metadata, "description");
    if (!isPlainRecord(description)) throw new TypeError("metadata.description must be a readable plain object.");
    return Object.freeze({
      baseSchemaVersion: MAJIK_SKU_BASE_SCHEMA_VERSION,
      __type: readRequiredOwnDataProperty(this, "__type") as string,
      __object: "json",
      id: readRequiredOwnDataProperty(this, "id") as TId,
      slug: readRequiredOwnDataProperty(this, "slug") as string,
      name: readRequiredOwnDataProperty(this, "name") as string,
      category: readRequiredOwnDataProperty(metadata, "category") as string,
      type: readRequiredOwnDataProperty(metadata, "type") as TMetadata["type"],
      status: readRequiredOwnDataProperty(settings, "status") as TSettings["status"],
      timestamp: readRequiredOwnDataProperty(this, "timestamp") as string,
      last_update: readRequiredOwnDataProperty(this, "last_update") as string,
      metadata: metadata as MajikSKUDeepReadonly<TMetadata>,
      settings: settings as MajikSKUDeepReadonly<TSettings>
    });
  }

  /** Return the shared JSON projection; subclasses may override to add their fields. */
  toJSON(): MajikSKUBaseJSON<TMetadata, TSettings, TId> {
    const result = this.validateBase();
    if (!result.valid) throw new MajikSKUValidationError(result);
    return createSafeDataProjection(this.toBaseJSON(), "SKU JSON") as MajikSKUBaseJSON<TMetadata, TSettings, TId>;
  }

  /**
   * Serialize this SKU through its overridable JSON projection.
   * @param space Optional JSON indentation spacing, as accepted by JSON.stringify.
   * @returns The serialized JSON text.
   * @throws {TypeError} If JSON serialization does not produce text.
   */
  serialize(space?: string | number): string {
    this.assertValid();
    return safeJsonStringify(this.toJSON(), "SKU JSON", space);
  }

  /**
   * Collect the common runtime invariants without dispatching to subclass
   * overrides. This is safe to use during base construction.
   */
  private collectBaseValidationResult(): MajikSKUValidationResult {
    const issues: MajikSKUValidationIssue[] = [];
    let issueOverflow = false;
    const addIssue = (
      code: MajikSKUValidationCode,
      field: string,
      message: string
    ): void => {
      if (issues.length < MAJIK_SKU_SECURITY_LIMITS.validationIssues) {
        issues.push({ code, field, message });
      } else if (!issueOverflow) {
        issues[MAJIK_SKU_SECURITY_LIMITS.validationIssues - 1] = {
          code: MAJIK_SKU_VALIDATION_CODES.limitExceeded,
          field: "validation.issues",
          message: "Additional validation issues were omitted after reaching the maximum of " + MAJIK_SKU_SECURITY_LIMITS.validationIssues + "."
        };
        issueOverflow = true;
      }
    };

    if (!isNonEmptyString(this.id)) {
      addIssue(MAJIK_SKU_VALIDATION_CODES.idRequired, "id", "must be a non-empty string");
    } else if (!isWithinCharacterLimit(this.id, MAJIK_SKU_SECURITY_LIMITS.idLength)) {
      addIssue(MAJIK_SKU_VALIDATION_CODES.limitExceeded, "id", "must not exceed " + MAJIK_SKU_SECURITY_LIMITS.idLength + " characters");
    }
    if (!isNonEmptyString(this.name)) {
      addIssue(MAJIK_SKU_VALIDATION_CODES.nameRequired, "name", "must be a non-empty string");
    } else if (!isWithinCharacterLimit(this.name, MAJIK_SKU_SECURITY_LIMITS.nameLength)) {
      addIssue(MAJIK_SKU_VALIDATION_CODES.limitExceeded, "name", "must not exceed " + MAJIK_SKU_SECURITY_LIMITS.nameLength + " characters");
    }
    if (!isNonEmptyString(this.slug)) {
      addIssue(MAJIK_SKU_VALIDATION_CODES.slugRequired, "slug", "must be a non-empty string");
    } else if (!isWithinCharacterLimit(this.slug, MAJIK_SKU_SECURITY_LIMITS.slugLength)) {
      addIssue(MAJIK_SKU_VALIDATION_CODES.limitExceeded, "slug", "must not exceed " + MAJIK_SKU_SECURITY_LIMITS.slugLength + " characters");
    }
    if (!isValidISODateString(this.timestamp)) {
      addIssue(
        MAJIK_SKU_VALIDATION_CODES.timestampInvalid,
        "timestamp",
        "must be a canonical ISO-8601 UTC timestamp"
      );
    }
    if (!isValidISODateString(this.last_update)) {
      addIssue(
        MAJIK_SKU_VALIDATION_CODES.lastUpdateInvalid,
        "last_update",
        "must be a canonical ISO-8601 UTC timestamp"
      );
    }

    try {
      assertSafeDataGraph({ metadata: this.metadata, settings: this.settings }, "SKU data");
    } catch (error) {
      addIssue(MAJIK_SKU_VALIDATION_CODES.dataInvalid, "data", error instanceof Error ? error.message : "contains data that cannot be inspected safely");
    }

    const metadata: unknown = this.metadata;
    if (!isPlainRecord(metadata)) {
      addIssue(
        MAJIK_SKU_VALIDATION_CODES.metadataInvalid,
        "metadata",
        "must be a plain object"
      );
    } else {
      const category = readOwnDataProperty(metadata, "category");
      if (!isNonEmptyString(category)) {
        addIssue(MAJIK_SKU_VALIDATION_CODES.categoryRequired, "metadata.category", "must be a non-empty string");
      } else if (!isWithinCharacterLimit(category, MAJIK_SKU_SECURITY_LIMITS.categoryLength)) {
        addIssue(MAJIK_SKU_VALIDATION_CODES.limitExceeded, "metadata.category", "must not exceed " + MAJIK_SKU_SECURITY_LIMITS.categoryLength + " characters");
      }

      const type = readOwnDataProperty(metadata, "type");
      if (!isNonEmptyString(type)) {
        addIssue(MAJIK_SKU_VALIDATION_CODES.typeRequired, "metadata.type", "must be a non-empty string");
      } else if (!isWithinCharacterLimit(type, MAJIK_SKU_SECURITY_LIMITS.typeLength)) {
        addIssue(MAJIK_SKU_VALIDATION_CODES.limitExceeded, "metadata.type", "must not exceed " + MAJIK_SKU_SECURITY_LIMITS.typeLength + " characters");
      }

      const sku = readOwnDataProperty(metadata, "sku");
      if (sku !== undefined && !isNonEmptyString(sku)) {
        addIssue(
          MAJIK_SKU_VALIDATION_CODES.skuInvalid,
          "metadata.sku",
          "must be a non-empty string when provided"
        );
      }

      const description = readOwnDataProperty(metadata, "description");
      if (!isPlainRecord(description)) {
        addIssue(
          MAJIK_SKU_VALIDATION_CODES.descriptionInvalid,
          "metadata.description",
          "must be a plain object"
        );
      } else {
        const descriptionText = readOwnDataProperty(description, "text");
        if (!isNonEmptyString(descriptionText)) {
          addIssue(MAJIK_SKU_VALIDATION_CODES.descriptionTextRequired, "metadata.description.text", "must be a non-empty string");
        } else if (typeof descriptionText === "string" && (descriptionText.length > MAJIK_SKU_SECURITY_LIMITS.descriptionTextBytes || utf8ByteLength(descriptionText) > MAJIK_SKU_SECURITY_LIMITS.descriptionTextBytes)) {
          addIssue(MAJIK_SKU_VALIDATION_CODES.limitExceeded, "metadata.description.text", "must not exceed " + MAJIK_SKU_SECURITY_LIMITS.descriptionTextBytes + " UTF-8 bytes");
        }

        const descriptionHtml = readOwnDataProperty(description, "html");
        if (descriptionHtml !== undefined && !isNonEmptyString(descriptionHtml)) {
          addIssue(MAJIK_SKU_VALIDATION_CODES.descriptionHtmlInvalid, "metadata.description.html", "must be a non-empty string when provided");
        } else if (typeof descriptionHtml === "string" && (descriptionHtml.length > MAJIK_SKU_SECURITY_LIMITS.htmlDescriptionBytes || utf8ByteLength(descriptionHtml) > MAJIK_SKU_SECURITY_LIMITS.htmlDescriptionBytes)) {
          addIssue(MAJIK_SKU_VALIDATION_CODES.limitExceeded, "metadata.description.html", "must not exceed " + MAJIK_SKU_SECURITY_LIMITS.htmlDescriptionBytes + " UTF-8 bytes");
        }

        const descriptionSeo = readOwnDataProperty(description, "seo");
        if (descriptionSeo !== undefined && !isNonEmptyString(descriptionSeo)) {
          addIssue(MAJIK_SKU_VALIDATION_CODES.descriptionSeoInvalid, "metadata.description.seo", "must be a non-empty string when provided");
        } else if (typeof descriptionSeo === "string" && !isWithinCharacterLimit(descriptionSeo, MAJIK_SKU_SECURITY_LIMITS.seoDescriptionLength)) {
          addIssue(MAJIK_SKU_VALIDATION_CODES.limitExceeded, "metadata.description.seo", "must not exceed " + MAJIK_SKU_SECURITY_LIMITS.seoDescriptionLength + " characters");
        }
      }

      const photosValue = readOwnDataProperty(metadata, "photos");
      if (photosValue !== undefined) {
        let isPhotosArray = false;
        try {
          isPhotosArray = Array.isArray(photosValue);
        } catch {
          isPhotosArray = false;
        }

        if (!isPhotosArray || typeof photosValue !== "object" || photosValue === null) {
          addIssue(
            MAJIK_SKU_VALIDATION_CODES.photosInvalid,
            "metadata.photos",
            "must be an array when provided"
          );
        } else {
          const photosLength = readOwnDataProperty(photosValue, "length");
          if (
            typeof photosLength !== "number" ||
            !Number.isSafeInteger(photosLength) ||
            photosLength < 0
          ) {
            addIssue(
              MAJIK_SKU_VALIDATION_CODES.photosInvalid,
              "metadata.photos",
              "must be an array when provided"
            );
          } else if (photosLength > MAJIK_SKU_SECURITY_LIMITS.photoEntries) {
            addIssue(MAJIK_SKU_VALIDATION_CODES.limitExceeded, "metadata.photos", "must not contain more than " + MAJIK_SKU_SECURITY_LIMITS.photoEntries + " entries");
          } else {
            for (let index = 0; index < photosLength; index += 1) {
              const photo = readOwnDataProperty(photosValue, String(index));
              if (!isNonEmptyString(photo)) {
                addIssue(MAJIK_SKU_VALIDATION_CODES.photoInvalid, "metadata.photos[" + index + "]", "must be a non-empty string");
              } else if (typeof photo === "string" && !isWithinCharacterLimit(photo, MAJIK_SKU_SECURITY_LIMITS.photoPathLength)) {
                addIssue(MAJIK_SKU_VALIDATION_CODES.limitExceeded, "metadata.photos[" + index + "]", "must not exceed " + MAJIK_SKU_SECURITY_LIMITS.photoPathLength + " characters");
              }
            }
          }
        }
      }
    }

    const settings: unknown = this.settings;
    if (!isPlainRecord(settings)) {
      addIssue(
        MAJIK_SKU_VALIDATION_CODES.settingsInvalid,
        "settings",
        "must be a plain object"
      );
    } else {
      const status = readOwnDataProperty(settings, "status");
      if (!isNonEmptyString(status)) {
        addIssue(
          MAJIK_SKU_VALIDATION_CODES.statusRequired,
          "settings.status",
          "must be a non-empty string"
        );
      }

      const visibility = readOwnDataProperty(settings, "visibility");
      if (!isNonEmptyString(visibility)) {
        addIssue(
          MAJIK_SKU_VALIDATION_CODES.visibilityRequired,
          "settings.visibility",
          "must be a non-empty string"
        );
      }

      const system = readOwnDataProperty(settings, "system");
      if (system !== undefined) {
        if (!isPlainRecord(system)) {
          addIssue(
            MAJIK_SKU_VALIDATION_CODES.systemSettingsInvalid,
            "settings.system",
            "must be a plain object when provided"
          );
        } else {
          const isRestricted = readOwnDataProperty(system, "isRestricted");
          if (typeof isRestricted !== "boolean") {
            addIssue(
              MAJIK_SKU_VALIDATION_CODES.restrictedFlagInvalid,
              "settings.system.isRestricted",
              "must be a boolean"
            );
          }

          const restrictedUntil = readOwnDataProperty(system, "restrictedUntil");
          if (
            restrictedUntil !== undefined &&
            !isValidISODateString(restrictedUntil)
          ) {
            addIssue(
              MAJIK_SKU_VALIDATION_CODES.restrictedUntilInvalid,
              "settings.system.restrictedUntil",
              "must be a canonical ISO-8601 UTC timestamp"
            );
          }
        }
      }
    }

    return new MajikSKUValidationResult(issues);
  }

  /** Set `last_update` to the current time in canonical ISO-8601 UTC format. */
  protected updateTimestamp(): void {
    this.last_update = new Date().toISOString();
  }
}

freezeClassApi(MajikSKU);
