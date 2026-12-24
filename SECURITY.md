# Security Policy

MajikSKU is an independently maintained project by Zelijah under the `jedlsf` GitHub account.

## Supported versions

MajikSKU is currently pre-1.0. Please report vulnerabilities that affect the latest available package release or the current default branch. Security fixes and supported release ranges will be documented here as the project matures.

## Report a vulnerability

**Please do not report an exploitable vulnerability in a public GitHub issue or pull request.**

Use GitHub's private vulnerability reporting feature for this repository when it is enabled and available to you. If private reporting is unavailable, contact the maintainer through the [GitHub profile](https://github.com/jedlsf). Do not include vulnerability details in a public issue or pull request.

Include as much of the following information as you can:

- A short description of the suspected vulnerability and its possible impact.
- The affected package version, commit, or branch.
- The environment and configuration needed to reproduce it.
- Clear reproduction steps or a minimal proof of concept.
- Any suggested mitigation, if known.

Do not include real credentials, private customer data, production secrets, or data belonging to another person. Use redacted examples.

## What happens next

The maintainer will review the report, request clarification when needed, and work on a fix or mitigation when the issue is confirmed. Please allow maintainers a reasonable opportunity to investigate and release a fix before sharing details publicly.

There is currently no published bug-bounty program or guaranteed response-time commitment.

## Scope

Reports may cover vulnerabilities in:

- MajikSKU's public package API and runtime behavior.
- Validation, serialization, and capability handling.
- The package's build and release artifacts.
- Dependencies where the issue creates a demonstrable risk to MajikSKU consumers.

General usage questions and ordinary bugs that do not have a security impact can be reported through the repository's regular issue tracker.


## Runtime data limits

MajikSKU applies bounded-input safeguards to its common data paths. The current limits are:

| Limit | Maximum |
| --- | ---: |
| ID length | 256 characters |
| Name / slug | 512 characters |
| Category / type | 256 characters |
| Description text | 16 KB (UTF-8) |
| HTML description | 32 KB (UTF-8) |
| SEO description | 1,024 characters |
| Photo entries | 500 |
| Photo URL/path | 2,048 characters |
| Object nesting | 32 levels |
| Object properties | 512 per object |
| Aggregate data payload | 2 MB (UTF-8 JSON) |
| Capability registrations | 512 per registry |
| Capability key | 128 characters |
| Validation issues | 512 per validation result |

Character limits count Unicode code points. Plain-text and HTML description limits count UTF-8 bytes. The aggregate payload limit counts the compact projected JSON representation; pretty-printed output is checked again after formatting. The root of a data graph is nesting level 1, and array entries count toward per-object property limits.

### Safe input and serialization behavior

- Constructors, the generic factory, updates, and capability registration inspect own data properties rather than invoking getters.
- Accessors, unreadable proxy operations, cycles, unsupported values, excessive nesting, excessive property counts, and oversized payloads are rejected.
- Custom class instances may be present in metadata/settings when their state is available as inspectable own data properties. Prototype methods and inherited getters are not read. Private fields are not visible to this projection.
- The inherited SKU `toJSON()` validates the base contract and returns a bounded data projection, so ordinary `JSON.stringify(sku)` does not traverse live metadata/settings directly or invoke nested custom `toJSON` hooks. `serialize()` runs full subclass validation and bounds the final JSON text, including any requested indentation.
- `toBaseJSON()` deliberately remains a live-reference view for compatibility; serializing that view directly with `JSON.stringify` is not the safe serialization path.
- A subclass override of the SKU's top-level `toJSON()` method remains an explicit extension point. `serialize()` still bounds the returned data graph, but the subclass method itself is trusted code.
- Built-in class APIs are frozen to prevent accidental replacement of shared methods. This does not freeze SKU instances or prevent subclasses from declaring their own members.

Metadata and settings remain intentionally mutable live references for compatibility. Direct mutation bypasses setter-time checks and automatic timestamp updates; call `validateSelf()` or `assertValid()` before trusting directly mutated values.

These safeguards reduce accidental resource exhaustion and unsafe property execution. They are not a JavaScript sandbox and cannot prevent side effects from arbitrary proxy traps or malicious code already executing in the same process.
