import type { Brand } from "./brand.js";

/** Default branded SKU identity; consumers can declare domain-specific IDs. */
export type MajikSKUId<TKind extends string = "MajikSKU"> = Brand<string, TKind>;
