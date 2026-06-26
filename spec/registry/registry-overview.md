# BrainPack Registry Overview

The BrainPack Registry Specification defines the metadata contract future local or remote registries must follow.

This specification is documentation and validation only. It does not implement network access, cloud services, marketplace behavior, remote APIs, package installation, cryptography, or search execution.

## Purpose

A registry is an index of BrainPack-compatible packages. A package may describe a plugin, starter brain, SDK integration, acceptance fixture set, or other future BrainPack extension type.

The registry standard exists so future registries can expose consistent metadata without owning BrainPack Foundation contracts.

## Scope

Included:

- Registry package metadata
- Compatibility metadata
- Searchable metadata schema
- Security metadata
- Future signing fields
- Certification metadata
- Lifecycle states

Excluded:

- Network transport
- Remote API design
- Marketplace operations
- Payment, ranking, or download flows
- Runtime installation
- Cryptographic implementation

## Local First

Registries must support offline inspection when registry metadata is present locally.

Future remote registry implementations may synchronize metadata, but the Registry Specification does not require or define remote access.
