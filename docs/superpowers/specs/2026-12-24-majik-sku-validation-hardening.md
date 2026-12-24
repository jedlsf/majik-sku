# MajikSKU Validation Hardening — Design

**Date:** 2026-12-24  
**Status:** Approved for implementation  
**Scope:** Base validation of plain records and photo arrays

## Problem

The base validator checks whether metadata, description, settings, and system settings are plain records, but it then reads those properties directly. A plain object may define accessors that throw. A Proxy may throw from an own-property descriptor trap. A revoked Proxy around an array may also throw when Array.isArray() is evaluated.

Those inputs could leak raw exceptions from validateBase() or constructor validation instead of returning the structured validation result promised by the API.

## Decision

Read validated record fields through Object.getOwnPropertyDescriptor() and consume only data descriptors. Do not invoke accessors. Convert missing/accessor/unreadable values into the same invalid-field issues already used for missing or malformed values.

Descriptor inspection is wrapped in try/catch because Proxy traps can throw. Photo arrays are handled defensively around Array.isArray(), length descriptor access, and indexed item descriptors.

## Compatibility

- No validation code values or public method signatures change.
- Normal plain objects and arrays retain existing behavior.
- Inherited properties do not satisfy required own metadata/settings fields.
- Accessor fields are treated as invalid input and never invoked.
- Revoked or hostile proxies produce structured validation issues instead of raw exceptions.
- No object is cloned or mutated by validation.

## Non-goals

No deep cloning, sanitization, mutation of metadata/settings, domain parsing, or generic arbitrary-object validation framework is introduced.

## Acceptance criteria

1. Throwing accessors are not invoked during base validation.
2. Descriptor-trap exceptions are represented as structured field issues.
3. Revoked photo-array proxies produce a photos invalid issue.
4. Existing valid records produce the same successful result.
5. Stable validation codes and field paths remain unchanged.
6. No public API, dependency, serialization, capability, or money contract changes.
