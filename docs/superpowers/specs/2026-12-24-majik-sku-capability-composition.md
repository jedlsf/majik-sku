# MajikSKU Capability Composition — Design Specification

**Date:** 2026-12-24  
**Status:** Approved for implementation  
**Scope:** Generic capability descriptor and optional runtime registry

## Intent

Define how concrete SKU domains may compose optional capabilities without adding unrelated behavior to the abstract MajikSKU root.

## Goals

- Preserve the existing MajikSKUCapability config generic as the first type parameter.
- Add an optional literal key type for strongly typed capability identity.
- Provide a small registry for domains that need runtime registration/removal.
- Enforce one registered capability per key and make replacement explicit.
- Preserve registration order and capability object identity.
- Keep capability ownership, state, validation, lifecycle, and serialization domain-owned.
- Export the contract and registry through the package root facade.
- Cover runtime behavior and closed-union lookup with Vitest and TypeScript fixtures.

## Non-goals

- Add a capabilities property or registry to MajikSKU.
- Change MajikSKU generic parameters or base serialization.
- Add pricing, inventory, finance, ticketing, or other domain capability implementations.
- Add dependency graphs, plugin discovery, lifecycle hooks, events, or automatic initialization/disposal.
- Clone, freeze, validate, or serialize capability objects.
- Add runtime dependencies or CI.

## Composition choices

A fixed set of capabilities should be represented as ordinary typed properties and interfaces on a concrete SKU class. Dynamic registration is optional and should be used only when a domain needs to attach or remove capability objects at runtime.

The registry is a standalone utility. A concrete SKU may own a typed registry property; MajikSKU does not.

## Contract

The descriptor is:

~~~ts
interface MajikSKUCapability<TConfig = unknown, TKey extends string = string> {
  readonly key: TKey;
  readonly config?: TConfig;
}
~~~

TConfig remains first to preserve the pre-existing generic contract. TKey is an optional second generic and should be a stable, namespaced literal.

A closed registry is parameterized by a union of accepted capability interfaces. get(key) narrows to the member whose key matches. A registry created without a closed union remains open to any MajikSKUCapability and returns the broad descriptor type.

## Registration semantics

- A key must be a non-empty string with no leading or trailing whitespace.
- Keys are compared exactly and case-sensitively.
- A registry contains at most one capability for each key.
- Registering an existing key throws and does not mutate the existing registration.
- Replacing an implementation requires an explicit unregister() followed by register().
- register() returns the registry for chaining.
- get() returns the original object reference or undefined.
- has() checks current membership.
- unregister() returns true only when a registration was removed.
- list() returns a frozen array snapshot in insertion order; capability objects are not frozen.
- clear() removes all registrations.
- The registry does not impose key prefixes at runtime; namespaced keys are the public convention.

## Ownership and serialization

The registry is owned by the concrete domain that creates it. It does not become a field on MajikSKU and does not participate in base JSON projection. Concrete domains decide whether capability state belongs in their own serialized representation and how it is validated, migrated, initialized, or disposed.

The registry does not attempt to infer dependencies or ordering between capabilities. Registration order is observable through list(), but it does not imply automatic execution order.

## Acceptance criteria

1. Existing one-parameter MajikSKUCapability<TConfig> usage remains valid.
2. Literal key types constrain closed registries at compile time.
3. Duplicate keys are rejected without replacing the existing object.
4. Invalid runtime keys are rejected.
5. get(), has(), unregister(), list(), and clear() have deterministic behavior.
6. list() is an immutable snapshot while retaining capability object identity.
7. The abstract MajikSKU class and its generics remain unchanged.
8. The root package facade exports the registry and capability types.
9. Unit and compile-time tests cover the contract.
10. No CI workflow, money API, or domain-specific capability is introduced.
