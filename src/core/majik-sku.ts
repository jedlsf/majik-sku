import type {
  MajikSKUBaseJSON,
  MajikSKUBaseMetadata,
  MajikSKUInit,
  MajikSKUSettings
} from "./contracts/index.js";
import {
  assertNonEmptyString,
  isNonEmptyString,
  isValidISODateString,
  slugify
} from "./utils/index.js";
import {
  MajikSKUValidationError,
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
  metadata: TMetadata;
  settings: TSettings;

  protected constructor(init: MajikSKUInit<TMetadata, TSettings, TId>) {
    this.id = assertNonEmptyString(init.id, "id") as TId;
    this.name = assertNonEmptyString(init.name, "name");
    this.slug = isNonEmptyString(init.slug) ? init.slug.trim() : slugify(this.name);

    this.timestamp = init.timestamp ?? new Date().toISOString();
    this.last_update = init.last_update ?? this.timestamp;

    if (!isValidISODateString(this.timestamp)) {
      throw new TypeError("timestamp must be a canonical ISO-8601 UTC timestamp.");
    }
    if (!isValidISODateString(this.last_update)) {
      throw new TypeError("last_update must be a canonical ISO-8601 UTC timestamp.");
    }

    this.metadata = init.metadata;
    this.settings = init.settings;

    assertNonEmptyString(this.metadata.category, "metadata.category");
    assertNonEmptyString(this.metadata.type, "metadata.type");
    assertNonEmptyString(this.metadata.description.text, "metadata.description.text");
    assertNonEmptyString(this.settings.status, "settings.status");
    assertNonEmptyString(this.settings.visibility, "settings.visibility");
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
    this.metadata.photos = photos.map((photo, index) =>
      assertNonEmptyString(photo, "photos[" + index + "]")
    );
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
    if (restrictedUntil === undefined || restrictedUntil.trim().length === 0) {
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

  /** Validate the common SKU contract; subclasses add their own invariants. */
  validateBase(throwError = false): boolean {
    const issues: MajikSKUValidationIssue[] = [];

    if (!isNonEmptyString(this.id)) {
      issues.push({ field: "id", message: "must be a non-empty string" });
    }
    if (!isNonEmptyString(this.name)) {
      issues.push({ field: "name", message: "must be a non-empty string" });
    }
    if (!isNonEmptyString(this.slug)) {
      issues.push({ field: "slug", message: "must be a non-empty string" });
    }
    if (!isNonEmptyString(this.metadata.category)) {
      issues.push({ field: "metadata.category", message: "must be a non-empty string" });
    }
    if (!isNonEmptyString(this.metadata.type)) {
      issues.push({ field: "metadata.type", message: "must be a non-empty string" });
    }
    if (!isNonEmptyString(this.metadata.description.text)) {
      issues.push({ field: "metadata.description.text", message: "must be a non-empty string" });
    }
    if (!isValidISODateString(this.timestamp)) {
      issues.push({ field: "timestamp", message: "must be a canonical ISO-8601 UTC timestamp" });
    }
    if (!isValidISODateString(this.last_update)) {
      issues.push({ field: "last_update", message: "must be a canonical ISO-8601 UTC timestamp" });
    }

    if (issues.length > 0 && throwError) {
      throw new MajikSKUValidationError(issues);
    }
    return issues.length === 0;
  }

  /** Subclasses may override and call super.validateSelf(). */
  validateSelf(throwError = false): boolean {
    return this.validateBase(throwError);
  }

  /** Shared serialization projection; subclasses append domain-specific fields. */
  toBaseJSON(): MajikSKUBaseJSON<TMetadata, TSettings, TId> {
    return {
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
      metadata: this.metadata,
      settings: this.settings
    };
  }

  protected updateTimestamp(): void {
    this.last_update = new Date().toISOString();
  }
}
