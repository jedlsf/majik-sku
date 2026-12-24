import { describe, expect, it } from "vitest";
import { MajikSKUCapabilityRegistry as RootCapabilityRegistry } from "../../../src/index.js";
import { MajikSKUCapabilityRegistry } from "../../../src/capabilities.js";

describe("public capability entry point", () => {
  it("re-exports the same registry constructor from the root package facade", () => {
    expect(MajikSKUCapabilityRegistry).toBe(RootCapabilityRegistry);
  });

  it("constructs a registry through the focused capability facade", () => {
    const registry = new MajikSKUCapabilityRegistry();

    expect(registry.size).toBe(0);
    expect(registry.list()).toEqual([]);
  });
});
