# Publishing Registry Metadata

This document explains how future registries can implement the BrainPack Registry Specification.

No publishing service, remote API, cloud system, package download flow, or marketplace is implemented in this phase.

## Registry Manifest

A future registry should publish a deterministic manifest that follows:

```text
spec/registry/registry-manifest.md
```

The manifest lists Registry Package entries.

## Registry Package Metadata

Each package entry should follow:

```text
spec/registry/registry-package.md
```

Required package metadata includes package identity, compatibility, capabilities, dependencies, checksum, future signature metadata, acceptance score, and certification level.

## Compatibility Metadata

Future registries should declare compatibility for:

- BrainPack Version
- Plugin API Version
- SDK Version
- Reference Engine Version
- Minimum Version
- Maximum Version

## Certification Metadata

Registry package entries must expose:

- Acceptance Score
- Badge
- Certification
- Validation Date
- Compatibility

## Security Metadata

Future registries should expose checksums and hash metadata.

Signatures are reserved for future use and require a future RFC before implementation.

## Publishing Checklist

Before publishing registry metadata, maintainers should verify:

1. Package metadata is complete.
2. Compatibility metadata is present.
3. Acceptance metadata is current.
4. Checksum metadata is present.
5. Signature metadata is present or explicitly `null`.
6. Lifecycle status is accurate.

## Non-Goals

This document does not define package download, installation, remote registry APIs, marketplace features, cloud sync, or cryptographic implementation.
