# BrainPack Plugin Standard

Status: Standard

The BrainPack Plugin Standard defines how optional extensions integrate with BrainPack without changing the Brain Engine, Reference Contract v1, Detector, Extractor, or Plugin API.

Plugins are extensions. They may add deterministic detection, extraction, enrichment, validation, benchmarking, migration, documentation, or analysis behavior through the Plugin API. The Brain Engine remains independent and must never require a plugin to collect, compile, adapt, or output provider context.

## Goals

- Define the required plugin manifest.
- Define supported capability profiles.
- Define plugin lifecycle and certification rules.
- Define compatibility expectations.
- Define local self-test requirements.

## Non-Goals

- No Marketplace.
- No Cloud.
- No AI integration.
- No remote registry.
- No plugin download system.
- No official technology plugin implementation.
- No changes to BPP, BPS, BPI, BPT, BPA, Reference Contract v1, Brain Engine, Detector, Extractor, or Plugin API.

## Local-First Requirement

Every plugin must work without internet access. A plugin may read local project files and local plugin files only unless a future standard explicitly expands the contract.

## Engine Independence

The Brain Engine consumes Knowledge Units. Plugins may help produce or validate Knowledge Units before the engine runs, but the engine must remain usable without plugins.

## Required Documents

- `plugin-manifest.md`
- `plugin-capabilities.md`
- `plugin-certification.md`
- `plugin-lifecycle.md`
- `plugin-compatibility.md`

## Future Extension Points

The following are roadmap items only and are not implemented by this standard:

- Plugin Registry
- Plugin Marketplace
- Plugin Download
- Plugin Signing
- Remote Distribution
