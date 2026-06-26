# BrainPack Registry Package

A Registry Package is one indexed BrainPack-compatible package.

## Required Fields

- `packageId`
- `name`
- `version`
- `author`
- `license`
- `homepage`
- `repository`
- `compatibility`
- `capabilities`
- `dependencies`
- `checksum`
- `signature`
- `acceptanceScore`
- `certificationLevel`

## Required Field Labels

- Package ID
- Name
- Version
- Author
- License
- Homepage
- Repository
- Compatibility
- Capabilities
- Dependencies
- Checksum
- Signature
- Acceptance Score
- Certification Level

## Package ID

`packageId` is the stable registry identifier for the package.

Package IDs must:

- Be lowercase.
- Use ASCII letters, numbers, and hyphens.
- Be unique within a registry manifest.

## Checksum

`checksum` identifies package content for verification.

The Registry Specification requires the field but does not define cryptographic implementation.

## Signature

`signature` is reserved for future signing support.

The value may be `null` until signing is implemented by a future registry.

## Certification

Registry packages must expose `acceptanceScore` and `certificationLevel`.

Certification values are defined in `registry-lifecycle.md`.
