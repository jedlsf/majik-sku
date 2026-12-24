import { createSafeDataProjection, freezeClassApi } from "./security/safe-data.js";
import type {
  CreateMajikSKUInput,
  MajikSKUInit
} from "./contracts/index.js";
import type {
  MajikSKUBaseMetadata,
  MajikSKUSettings
} from "./contracts/index.js";
import { MajikSKU } from "./majik-sku.js";

/**
 * Concrete, domain-neutral SKU record for applications that do not need a
 * custom subclass. Domain-specific models should extend MajikSKU directly or
 * extend this record when its generic behavior is a useful starting point.
 */
export class MajikSKURecord<
  TMetadata extends MajikSKUBaseMetadata = MajikSKUBaseMetadata,
  TSettings extends MajikSKUSettings = MajikSKUSettings,
  TId extends string = string
> extends MajikSKU<TMetadata, TSettings, TId> {
  /** Runtime type marker written into the common JSON projection. */
  override readonly __type: string = "MajikSKU";

  /** Create a concrete record from a fully populated initialization object. */
  constructor(init: MajikSKUInit<TMetadata, TSettings, TId>) {
    super(init);
  }
}

/**
 * Create a generic SKU from a compact input.
 *
 * Defaults are intentionally conservative: new records begin as draft/private,
 * and an omitted description falls back to the SKU name. The caller always
 * supplies the identifier so domain-specific ID policies remain in control.
 */
export function createMajikSKU<TId extends string = string>(
  input: CreateMajikSKUInput<TId>
): MajikSKURecord<MajikSKUBaseMetadata, MajikSKUSettings, TId> {
  input = createSafeDataProjection(input, "SKU factory input") as CreateMajikSKUInput<TId>;
  const description =
    typeof input.description === "string"
      ? { text: input.description }
      : input.description === undefined
        ? { text: input.name }
        : { ...input.description };

  const metadata: MajikSKUBaseMetadata = {
    category: input.category,
    type: input.type,
    description,
    ...(input.sku === undefined ? {} : { sku: input.sku }),
    ...(input.photos === undefined ? {} : { photos: [...input.photos] })
  };

  const settings: MajikSKUSettings = {
    status: input.status ?? "draft",
    visibility: input.visibility ?? "private",
    ...(input.system === undefined ? {} : { system: { ...input.system } })
  };

  const init: MajikSKUInit<MajikSKUBaseMetadata, MajikSKUSettings, TId> = {
    id: input.id,
    name: input.name,
    metadata,
    settings,
    ...(input.slug === undefined ? {} : { slug: input.slug }),
    ...(input.timestamp === undefined ? {} : { timestamp: input.timestamp }),
    ...(input.last_update === undefined ? {} : { last_update: input.last_update })
  };

  return new MajikSKURecord(init);
}

freezeClassApi(MajikSKURecord);
