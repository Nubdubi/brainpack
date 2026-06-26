# BrainPack Registry Manifest

A registry manifest is the top-level document that lists registry packages and registry metadata.

## Required Fields

- `id`
- `name`
- `version`
- `description`
- `packages`
- `generatedAt`
- `schemaVersion`

## Package List

`packages` must be an array of Registry Package entries.

Each entry must follow `registry-package.md`.

## Determinism

Registry manifests must be serializable in deterministic order.

Recommended order:

1. Package ID
2. Version
3. Certification Level

## Non-Goals

The manifest does not define package download, package execution, cloud synchronization, or remote search APIs.
