# AGENTS.md

This file provides repository-specific instructions for coding agents working in MajikSKU. It applies to the entire repository unless a deeper `AGENTS.md` is added in a subdirectory.

## Project identity and purpose

- **Project:** MajikSKU
- **Package:** `@thezelijah/majik-sku`
- **Maintainer / package author:** Zelijah
- **Repository:** `https://github.com/jedlsf/majik-sku`
- **License:** Apache-2.0

MajikSKU is an independently maintained, domain-neutral TypeScript library. It provides a reusable base model for catalogued products, services, subscriptions, and other SKU-based records. It is maintained under Zelijah's personal GitHub account; do not describe it as a Majikah Solutions product or as part of the Majikah ecosystem.

The base package owns common identity, metadata, settings, lifecycle helpers, validation, and a shared JSON representation. Applications own domain-specific behavior such as inventory, fulfillment, billing, pricing, entitlements, and stock rules.

The package is pre-1.0. Treat public API changes carefully, document compatibility implications, and do not assume that pre-1.0 status makes undocumented breaking changes acceptable.

## Before making changes

1. Read the relevant source files, tests, and public documentation before changing behavior.
2. Check `package.json` for the actual package scripts, dependencies, exports, and published-file list. Do not rely on assumptions from other repositories.
3. Keep changes focused on the requested task. Avoid unrelated refactors, dependency upgrades, formatting churn, or generated-file changes.
4. Preserve the package's domain-neutral boundary. Put domain-specific behavior in a consumer's concrete subclass or composition layer, not in the abstract base model.
5. Do not add CI workflows, GitHub Actions, automated release infrastructure, or publishing configuration unless explicitly requested.
6. Do not publish the package, create a release/tag, merge a pull request, or change version numbers unless explicitly requested.

## Repository map

| Path | Responsibility |
| --- | --- |
| `src/index.ts` | Package-root public facade. |
| `src/majik-sku.ts` | Public SKU model, record/factory, contracts, validation, identity, and security-limit exports. |
| `src/capabilities.ts` | Public optional-capabilities entry point. |
| `src/core/majik-sku.ts` | Abstract, domain-neutral SKU implementation. |
| `src/core/majik-sku-record.ts` | Concrete generic record and factory. |
| `src/core/contracts/` | Public-facing internal contracts and generic types. |
| `src/core/capabilities/` | Optional capability registry. |
| `src/core/metadata/` | Description and metadata helpers. |
| `src/core/settings/` | Settings implementation and exports. |
| `src/core/serialization/` | Serialization-related implementation. |
| `src/core/security/` | Central resource limits and safe data inspection/projection. |
| `src/core/validation/` | Validation results, issues, error types, and rules. |
| `src/core/types/` | Branded and shared type helpers. |
| `src/core/utils/` | Shared general-purpose utilities. |
| `tests/unit/core/` | Vitest runtime and adversarial tests. |
| `tests/types/` | Compile-time public API and generic type checks. |

Internal `src/core/**` modules are implementation details. Consumers should import through the package root or the documented subpaths: `@thezelijah/majik-sku`, `@thezelijah/majik-sku/majik-sku`, and `@thezelijah/majik-sku/capabilities`.

When adding or changing a public API:

- Export it through the appropriate public facade(s), not only through an internal barrel.
- Keep package `exports` in `package.json` aligned with actual build output.
- Add or update runtime tests and compile-time tests where relevant.
- Update `API_REFERENCE.md` and the relevant usage documentation.
- Some low-level security/data helpers are currently re-exported through `src/core/utils/index.ts` and therefore appear on the package-root export surface, even though the API reference focuses on the higher-level utilities. Preserve existing exports for compatibility; do not add more internal helpers to the public surface without a clear consumer-facing use case, and keep the reference aligned when public exports change.

## TypeScript and module conventions

- Use strict TypeScript. The compiler enables `strict`, `noImplicitAny`, `noImplicitReturns`, `noImplicitOverride`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, and `useUnknownInCatchVariables`.
- Do not introduce explicit or inferred `any`. Prefer `unknown`, generics, type guards, and narrow interfaces.
- Preserve generic information across APIs, especially `TMetadata`, `TSettings`, and `TId`. Avoid widening subclass-specific metadata or settings to the base interfaces.
- The project uses ES modules and `NodeNext` resolution. Use `.js` extensions in relative TypeScript import specifiers.
- Use `import type` for type-only imports; `verbatimModuleSyntax` is enabled.
- Keep optional-property behavior compatible with `exactOptionalPropertyTypes`. Do not silently replace omission with an explicit `undefined` unless the contract permits it.
- Use named exports and the existing barrel/facade structure. Avoid default exports unless an established API requires one.
- Prefer small, typed helpers when logic is shared. Put general-purpose helpers in `src/core/utils/`; keep security-specific helpers in `src/core/security/`.

## Domain and data-model boundaries

- `MajikSKU` is the shared, domain-neutral base. It does not allocate IDs; IDs are supplied by the owning application/domain.
- Keep `TMetadata`, `TSettings`, and `TId` generic through constructors, setters, updates, validation, and serialization.
- Domain-specific models should extend `MajikSKU` (or the generic record where appropriate) and own their extra fields, methods, invariants, and serialization additions.
- The base constructor validates only common state. Do not call subclass validation from base construction before subclass initialization is complete.
- Subclasses extending validation should call `super.validateSelf()` and combine base and domain results with `MajikSKUValidationResult.combine()`.
- Metadata and settings are intentionally mutable live references for compatibility. Direct mutation bypasses setter/update validation and timestamp updates. Prefer the supplied setters/update methods; call `validateSelf()` or `assertValid()` before trusting state that may have been directly mutated.
- Metadata and settings updates are shallow merges. Nested objects are replaced, not recursively merged. Preserve and document this behavior.
- Keep monetary values out of the generic SKU identity model. When a domain extension needs monetary values or calculations, use `MajikMoney` from `@thezelijah/majik-money`; do not introduce a competing custom money type or alternate money library where that abstraction applies.

## Validation and serialization invariants

These distinctions are important. Do not collapse them into one generic serialization method:

- `validateBase()` checks common SKU invariants and returns a validation result without throwing.
- `validateSelf()` is the subclass extension point. The base implementation delegates to common validation; subclasses add domain checks.
- `assertValid()` validates the complete object through `validateSelf()` and throws `MajikSKUValidationError` when invalid.
- `toBaseJSON()` returns a newly allocated, frozen outer envelope but intentionally retains the live metadata and settings references. It is not a deep snapshot or a safe serialization boundary.
- The inherited `toJSON()` validates common/base fields and returns a bounded data projection of the common JSON representation. It reads own enumerable data properties and does not use nested custom `toJSON()` hooks or inherited getters.
- `serialize()` runs full validation, including subclass validation, then safely serializes the overridable `toJSON()` result. A subclass override of `toJSON()` is trusted application code, although `serialize()` still bounds the returned data graph and final JSON text.
- Preserve the base JSON schema version contract. If the common envelope changes, consider migration/compatibility implications and update its tests and documentation.

Do not change these semantics accidentally. In particular, do not deep-freeze live SKU state or turn `toBaseJSON()` into a deep clone without an explicit design decision and corresponding compatibility work.

## Security and resource-limit invariants

The authoritative values live in `src/core/security/limits.ts` as `MAJIK_SKU_SECURITY_LIMITS`. Update that source first; keep `SECURITY.md`, tests, and any other documentation synchronized.

Current limits include:

- IDs: 256 Unicode code points.
- Names and slugs: 512 Unicode code points.
- Categories and types: 256 Unicode code points.
- Plain-text description: 16 KiB UTF-8.
- HTML description: 32 KiB UTF-8.
- SEO description: 1,024 Unicode code points.
- Photos: 500 entries, each no more than 2,048 Unicode code points.
- Object nesting: 32 levels; the root counts as level 1.
- Object properties: 512 per object; array entries count toward the array's property/entry limit.
- Aggregate projected JSON payload: 2 MiB UTF-8.
- Capability registrations: 512 per registry.
- Capability key: 128 Unicode code points.
- Validation issues: 512 per result.

Important implementation constraints:

- Use the central limit constants and their helpers. Do not duplicate numeric limits across source files.
- Character limits count Unicode code points, not UTF-16 code units. Byte limits count UTF-8 bytes.
- Safe projection accepts supported primitive values, arrays, plain objects, and custom class instances through inspectable own enumerable data properties.
- Reject accessors, unreadable descriptor operations, circular references, unsupported values, non-finite numbers, excessive nesting/property counts, and oversized payloads.
- Do not invoke getters or nested custom `toJSON()` hooks while inspecting/projecting input.
- The capability registry requires `key` to be an own data property, bounds its length, and safely checks an optional `config` graph. It retains the original capability object; it does not clone/freeze that object or validate the domain-specific meaning of its fields.
- Do not claim that these checks sandbox JavaScript or prevent arbitrary Proxy trap side effects. Proxy traps may execute during reflective inspection.
- Keep validation bounded. Preserve the issue cap and its deterministic overflow behavior.
- Keep class API freezing separate from instance state: built-in class APIs are protected, but live SKU instances and subclass prototypes must remain usable.

Any security change must include boundary tests, rejection tests, and tests that demonstrate getters or nested serialization hooks are not invoked where the contract promises that.

## Testing and verification

The project uses Vitest for runtime tests and TypeScript compilation for type tests. The Vitest configuration currently selects `tests/unit/**/*.test.ts`; `tests/types/**` is included by `tsconfig.json`.

Run commands from the repository root:

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the lockfile-pinned dependencies. |
| `npm run typecheck` | Type-check source, runtime tests, type tests, and the Vitest configuration. |
| `npm test` | Run the Vitest unit suite once. |
| `npm run build` | Emit JavaScript, declarations, declaration maps, and source maps to `dist/`. |
| `npm run check` | Run the repository's complete configured check sequence. |

For a focused runtime test, use `npx vitest run path/to/test.test.ts`.

Verification rules:

- Run the relevant tests for every behavior change. Run `npm run check` before considering a code change complete when the environment permits.
- For public type changes, check both `npm run typecheck` and the relevant `tests/types/**` coverage.
- For exports, inspect the emitted declarations/build output and verify each documented package entry point.
- Do not claim a command passed unless it was actually run against the current changes. Report blocked or unrun checks explicitly.
- Do not add a CI workflow just to automate these commands; CI is intentionally not part of the current repository setup unless the maintainer requests it.

## Documentation expectations

Keep documentation aligned with actual implementation and public exports:

- `README.md`: concise purpose, core concepts, first-use example, boundaries, links to detailed references, and independent Zelijah authorship.
- `INSTALLATION_GUIDE.md`: install prerequisites, end-to-end usage, extension patterns, validation, capability use, serialization, and money guidance.
- `API_REFERENCE.md`: accurate public export paths, signatures, defaults, validation codes, mutability, and serialization behavior.
- `SECURITY.md`: responsible reporting guidance, exact resource limits, defensive behavior, compatibility caveats, and explicit non-sandbox limitations.
- `CLI_README.md`: state clearly that the package is a library and does not currently ship a CLI; distinguish package usage from repository development commands.

Use examples that are independent of any unrelated company or ecosystem. Example capability keys and validation codes should be application-owned (for example, `example.product.inventory` or `product.stock.invalid`), not presented as globally reserved keys.

The root `AGENTS.md` is repository-maintainer guidance and is intentionally not part of the npm package's published `files` list unless that packaging decision is explicitly changed.

## Pull-request expectations

- Keep a pull request focused and explain behavioral changes, security implications, compatibility notes, and tests run.
- Update the pull-request checklist when architecture, exports, validation, serialization, or security boundaries change.
- Include tests for regressions and important edge cases, not only happy paths.
- Do not check off tests or verification steps that were not actually executed.
- Review the complete diff for unintended API, package metadata, documentation, and generated-file changes before opening or updating a pull request.
