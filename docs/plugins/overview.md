# Plugin Overview

BrainPack plugins are optional local extensions. They can add deterministic detection, extraction, enrichment, validation, benchmarking, migration, documentation, or analysis behavior through the Plugin API.

Plugins do not change the Brain Engine. BrainPack must continue to work when no plugins are installed.

## Philosophy

- Local-first.
- Deterministic.
- Provider independent.
- Contract driven.
- Optional by default.

## Boundaries

Plugins may feed Knowledge Units into the existing BrainPack flow. They must not replace the Generic Extractor, change Context generation, or modify frozen BrainPack contracts.

## Future Extension Points

Plugin Registry, Plugin Marketplace, Plugin Download, Plugin Signing, and Remote Distribution are future extension points only.
