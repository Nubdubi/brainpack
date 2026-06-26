# BrainPack Registry Versioning

Registry manifests and packages must use semantic versioning.

## Manifest Version

`version` identifies the registry manifest version.

`schemaVersion` identifies the Registry Specification schema version.

## Package Version

Package `version` must use semantic versioning.

## Compatibility Versions

Compatibility metadata must support:

- BrainPack Version
- Plugin API Version
- SDK Version
- Reference Engine Version
- Minimum Version
- Maximum Version

## Compatibility Rules

`minimumVersion` is inclusive.

`maximumVersion` is inclusive when present.

If `maximumVersion` is omitted or `null`, no maximum compatibility bound is declared.

## Breaking Changes

Breaking registry schema changes require an RFC and a major schema version.
