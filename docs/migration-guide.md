# BrainPack Migration Guide

This guide defines how BrainPack maintainers document migrations.

No migration tooling is implemented by this document.

## When Migration Is Required

Migration is required when a change affects public compatibility, including:

- Breaking SDK public API changes
- Plugin API changes
- Plugin Runtime compatibility changes
- Reference Engine contract changes
- Registry Specification breaking changes

## Migration Document Template

Each migration guide should include:

- Affected Component
- Current Version
- Target Version
- Breaking Changes
- Deprecated Features
- Required User Action
- Validation Steps

## Plugin Author Guidance

Plugin authors supporting multiple BrainPack versions should:

- Declare minimum supported BrainPack version.
- Declare maximum tested BrainPack version.
- Keep compatibility metadata current.
- Run `brainpack plugin validate`.
- Run `brainpack plugin self-test`.
- Run `brainpack acceptance`.

## Maintainer Validation

Maintainers should verify:

1. Compatibility report is complete.
2. Migration Required is explicit.
3. Deprecated Features are documented.
4. Semantic Versioning is respected.
5. Breaking Changes have an RFC.

## No Automatic Migration

BrainPack does not perform automatic migration in this phase.
