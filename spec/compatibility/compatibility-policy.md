# BrainPack Compatibility Policy

## Backward Compatibility

Patch and minor releases must preserve existing public contracts.

Backward Compatibility means a component that worked with a supported earlier compatible version must continue to work unless an RFC-approved major version changes the contract.

## Forward Compatibility

Forward Compatibility means a component should ignore unknown optional metadata fields when possible.

Forward Compatibility does not require support for future required fields.

## Breaking Changes

Breaking Changes require:

- RFC approval
- Migration documentation
- Acceptance validation
- Major version

## Deprecated Features

Deprecated Features must remain documented while supported.

Deprecation metadata must identify replacement behavior when available.

## Migration Policy

Migration Policy requires a migration guide before removing or changing public behavior.

No behavior may be removed from a compatible release without a deprecation period.

## Semantic Versioning

BrainPack uses semantic versioning:

- Patch: compatible fixes, documentation, validation, and release hygiene.
- Minor: compatible additions.
- Major: breaking changes approved by RFC.
