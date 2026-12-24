import { MAJIK_SKU_BASE_SCHEMA_VERSION } from "./contracts/index.js";
import type {
  MajikSKUBaseJSON,
  MajikSKUBaseMetadata,
  MajikSKUDeepReadonly,
  MajikSKUInit,
  MajikSKUSettings
} from "./contracts/index.js";
import {
  assertNonEmptyString,
  isNonEmptyString,
  isPlainRecord,
  isValidISODateString,
  slugify
} from "./utils/index.js";
import {
  MAJIK_SKU_VALIDATION_CODES,
  MajikSKUValidationError,
  MajikSKUValidationResult,
  type MajikSKUValidationCode,
  type MajikSKUValidationIssue
} from "./validation/index.js";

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
  abstract readonly __type: string;
  readonly __object = "class" as const;

  readonly id: TId;
  slug: string;
  name: string;
  readonly timestamp: string;
  last_update: string;
  /** Mutable live metadata; direct changes bypass automatic validation and timestamp updates. */
  metadata: TMetadata;
  /** Mutable live settings; direct changes bypass automatic validation and timestamp updates. */
  settings: TSettings;

  protected constructor(init: MajikSKUInit<TMetadata, TSettings, TId>) {
    this.id = (isNonEmptyString(init.id) ? init.id.trim() : init.id) as TId;
    this.name = isNonEmptyString(init.name) ? init.name.trim() : init.name;
    this.slug = isNonEmptyString(init.slug)
      ? init.slug.trim()
      : isNonEmptyString(this.name)
        ? slugify(this.name)
        : "";

    this.timestamp = init.timestamp ?? new Date().toISOString();
    this.last_update = init.last_update ?? this.timestamp;
    this.metadata = init.metadata;
    this.settings = init.settings;

    const result = this.collectBaseValidationResult();
    if (!result.valid) {
      throw new MajikSKUValidationError(result);
    }
  }

  get category(): string {
    return this.metadata.category;
  }

  get sku(): string | undefined {
    return this.metadata.sku;
  }

  get type(): TMetadata["type"] {
    return this.metadata.type;
  }

  get status(): TSettings["status"] {
    return this.settings.status;
  }

  get visibility(): TSettings["visibility"] {
    return this.settings.visibility;
  }

  get isRestricted(): boolean {
    return this.settings.system?.isRestricted ?? false;
  }

  get seo(): string {
    return this.metadata.description.seo?.trim()
      ? this.metadata.description.seo
      : this.metadata.description.text;
  }

  setName(name: string): this {
    this.name = assertNonEmptyString(name, "name");
    this.slug = slugify(this.name);
    this.updateTimestamp();
    return this;
  }

  setCategory(category: string): this {
    this.metadata.category = assertNonEmptyString(category, "category");
    this.updateTimestamp();
    return this;
  }

  setSKU(sku?: string): this {
    if (!isNonEmptyString(sku)) {
      delete this.metadata.sku;
    } else {
      this.metadata.sku = sku.trim();
    }
    this.updateTimestamp();
    return this;
  }

  setType(type: TMetadata["type"]): this {
    this.metadata.type = type;
    this.updateTimestamp();
    return this;
  }

  setDescription(html: string, text: string): this {
    this.metadata.description = {
      ...this.metadata.description,
      html: assertNonEmptyString(html, "description.html"),
      text: assertNonEmptyString(text, "description.text")
    };
    this.updateTimestamp();
    return this;
  }

  setDescriptionText(text: string): this {
    this.metadata.description.text = assertNonEmptyString(text, "description.text");
    this.updateTimestamp();
    return this;
  }

  setDescriptionHTML(html: string): this {
    this.metadata.description.html = assertNonEmptyString(html, "description.html");
    this.updateTimestamp();
    return this;
  }

  setDescriptionSEO(seo?: string): this {
    if (!isNonEmptyString(seo)) {
      delete this.metadata.description.seo;
    } else {
      this.metadata.description.seo = seo.trim();
    }
    this.updateTimestamp();
    return this;
  }

  setPhotos(photos: readonly string[]): this {
    if (!Array.isArray(photos)) {
      throw new TypeError("photos must be an array of strings.");
    }
    const normalizedPhotos: string[] = [];
    for (let index = 0; index < photos.length; index += 1) {
      const photo: unknown = photos[index];
      normalizedPhotos.push(
        assertNonEmptyString(
          typeof photo === "string" ? photo : "",
          "photos[" + index + "]"
        )
      );
    }
    this.metadata.photos = normalizedPhotos;
    this.updateTimestamp();
    return this;
  }

  setStatus(status: TSettings["status"]): this {
    this.settings.status = status;
    this.updateTimestamp();
    return this;
  }

  setVisibility(visibility: TSettings["visibility"]): this {
    this.settings.visibility = visibility;
    this.updateTimestamp();
    return this;
  }

  setRestricted(isRestricted: boolean): this {
    this.settings.system = { ...this.settings.system, isRestricted };
    this.updateTimestamp();
    return this;
  }

  setRestrictedUntil(restrictedUntil?: string): this {
    if (!isNonEmptyString(restrictedUntil)) {
      if (this.settings.system) {
        delete this.settings.system.restrictedUntil;
      }
    } else {
      if (!isValidISODateString(restrictedUntil)) {
        throw new TypeError("restrictedUntil must be a canonical ISO-8601 UTC timestamp.");
      }
      this.settings.system = {
        ...this.settings.system,
        isRestricted: this.settings.system?.isRestricted ?? false,
        restrictedUntil
      };
    }
    this.updateTimestamp();
    return this;
  }

  /** Validate only the common SKU contract without throwing. */
  validateBase(): MajikSKUValidationResult {
    return this.collectBaseValidationResult();
  }

  /** Subclasses may override and combine their issues with super.validateSelf(). */
  validateSelf(): MajikSKUValidationResult {
    return this.validateBase();
  }

  /** Validate the complete SKU contract and throw when any issue is present. */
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
    return Object.freeze({
      baseSchemaVersion: MAJIK_SKU_BASE_SCHEMA_VERSION,
      __type: this.__type,
      __object: "json",
      id: this.id,
      slug: this.slug,
      name: this.name,
      category: this.category,
      type: this.type,
      status: this.status,
      timestamp: this.timestamp,
      last_update: this.last_update,
      metadata: this.metadata as MajikSKUDeepReadonly<TMetadata>,
      settings: this.settings as MajikSKUDeepReadonly<TSettings>
    });
  }

  /**
   * Collect the common runtime invariants without dispatching to subclass
   * overrides. This is safe to use during base construction.
   */
  private collectBaseValidationResult(): MajikSKUValidationResult {
    const issues: MajikSKUValidationIssue[] = [];
    const addIssue = (
      code: MajikSKUValidationCode,
      field: string,
      message: string
    ): void => {
      issues.push({ code, field, message });
    };

    if (!isNonEmptyString(this.id)) {
      addIssue(
      MAJIK_SKU_VALIDATION_CODES.idRequired,
      "id",
      "must be a non-empty string"
    );
    }
    if (!isNonEmptyString(this.name)) {
      addIssue(
      MAJIK_SKU_VALIDATION_CODES.nameRequired,
      "name",
      "must be a non-empty string"
    );
    }
    if (!isNonEmptyString(this.slug)) {
      addIssue(
      MAJIK_SKU_VALIDATION_CODES.slugRequired,
      "slug",
      "must be a non-empty string"
    );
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

    const metadata: unknown = this.metadata;
    if (!isPlainRecord(metadata)) {
      addIssue(
      MAJIK_SKU_VALIDATION_CODES.metadataInvalid,
      "metadata",
      "must be a plain object"
    );
    } else {
      if (!isNonEmptyString(metadata.category)) {
        addIssue(
      MAJIK_SKU_VALIDATION_CODES.categoryRequired,
      "metadata.category",
      "must be a non-empty string"
    );
      }
      if (!isNonEmptyString(metadata.type)) {
        addIssue(
      MAJIK_SKU_VALIDATION_CODES.typeRequired,
      "metadata.type",
      "must be a non-empty string"
    );
      }
      if (metadata.sku !== undefined && !isNonEmptyString(metadata.sku)) {
        addIssue(
      MAJIK_SKU_VALIDATION_CODES.skuInvalid,
      "metadata.sku",
      "must be a non-empty string when provided"
    );
      }

      if (!isPlainRecord(metadata.description)) {
        addIssue(
      MAJIK_SKU_VALIDATION_CODES.descriptionInvalid,
      "metadata.description",
      "must be a plain object"
    );
      } else {
        if (!isNonEmptyString(metadata.description.text)) {
          addIssue(
      MAJIK_SKU_VALIDATION_CODES.descriptionTextRequired,
      "metadata.description.text",
      "must be a non-empty string"
    );
        }
        if (metadata.description.html !== undefined && !isNonEmptyString(metadata.description.html)) {
          addIssue(
      MAJIK_SKU_VALIDATION_CODES.descriptionHtmlInvalid,
      "metadata.description.html",
      "must be a non-empty string when provided"
    );
        }
        if (metadata.description.seo !== undefined && !isNonEmptyString(metadata.description.seo)) {
          addIssue(
      MAJIK_SKU_VALIDATION_CODES.descriptionSeoInvalid,
      "metadata.description.seo",
      "must be a non-empty string when provided"
    );
        }
      }

      if (metadata.photos !== undefined) {
        if (!Array.isArray(metadata.photos)) {
          addIssue(
      MAJIK_SKU_VALIDATION_CODES.photosInvalid,
      "metadata.photos",
      "must be an array when provided"
    );
        } else {
          const photos: readonly unknown[] = metadata.photos;
          for (let index = 0; index < photos.length; index += 1) {
            if (!isNonEmptyString(photos[index])) {
              addIssue(MAJIK_SKU_VALIDATION_CODES.photoInvalid, "metadata.photos[" + index + "]", "must be a non-empty string");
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
      if (!isNonEmptyString(settings.status)) {
        addIssue(
      MAJIK_SKU_VALIDATION_CODES.statusRequired,
      "settings.status",
      "must be a non-empty string"
    );
      }
      if (!isNonEmptyString(settings.visibility)) {
        addIssue(
      MAJIK_SKU_VALIDATION_CODES.visibilityRequired,
      "settings.visibility",
      "must be a non-empty string"
    );
      }

      if (settings.system !== undefined) {
        if (!isPlainRecord(settings.system)) {
          addIssue(
      MAJIK_SKU_VALIDATION_CODES.systemSettingsInvalid,
      "settings.system",
      "must be a plain object when provided"
    );
        } else {
          if (typeof settings.system.isRestricted !== "boolean") {
            addIssue(
      MAJIK_SKU_VALIDATION_CODES.restrictedFlagInvalid,
      "settings.system.isRestricted",
      "must be a boolean"
    );
          }
          if (settings.system.restrictedUntil !== undefined && !isValidISODateString(settings.system.restrictedUntil)) {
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

  protected updateTimestamp(): void {
    this.last_update = new Date().toISOString();
  }
}
