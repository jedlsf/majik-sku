# Security Policy

Majikah Solutions takes reports about security vulnerabilities in MajikSKU seriously.

## Supported versions

MajikSKU is currently pre-1.0. Please report vulnerabilities that affect the latest available package release or the current default branch. Security fixes and supported release ranges will be documented here as the project matures.

## Report a vulnerability

**Please do not report an exploitable vulnerability in a public GitHub issue or pull request.**

Send a private report to:

[**business@majikah.solutions**](mailto:business@majikah.solutions?subject=MajikSKU%20Security%20Report)

Include as much of the following information as you can:

- A short description of the suspected vulnerability and its possible impact.
- The affected package version, commit, or branch.
- The environment and configuration needed to reproduce it.
- Clear reproduction steps or a minimal proof of concept.
- Any suggested mitigation, if known.

Do not include real credentials, private customer data, production secrets, or data belonging to another person. Use redacted examples.

## What happens next

The maintainers will review the report, ask for clarification when needed, and work on a fix or mitigation when the issue is confirmed. Please allow maintainers a reasonable opportunity to investigate and release a fix before sharing details publicly.

There is currently no published bug-bounty program or guaranteed response-time commitment.

## Scope

Reports may cover vulnerabilities in:

- MajikSKU's public package API and runtime behavior.
- Validation, serialization, and capability handling.
- The package's build and release artifacts.
- Dependencies where the issue creates a demonstrable risk to MajikSKU consumers.

General usage questions and ordinary bugs that do not have a security impact can be reported through the repository's regular issue tracker.
