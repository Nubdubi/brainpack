# BrainPack Compatibility Testing

Compatibility testing defines verification expectations only.

No runtime testing implementation is added by this specification.

## Required Verification Relationships

### Plugin ↔ BrainPack

Verify that plugin manifest compatibility metadata matches the target BrainPack Version.

### SDK ↔ BrainPack

Verify that SDK public API compatibility metadata matches the target BrainPack Version.

### Runtime ↔ Plugins

Verify that Plugin Runtime compatibility metadata matches Plugin API Version and plugin capability declarations.

### Registry ↔ Plugins

Verify that Registry Specification metadata can describe plugin compatibility without executing plugin code.

### Reference Engine ↔ Context

Verify that Reference Engine output remains compatible with BPS and BPI context contracts.

## Compatibility Report

Every compatibility verification should produce a report with:

- Component
- Current Version
- Minimum Supported Version
- Maximum Tested Version
- Compatibility Status
- Migration Required
- Certification

## Non-Goals

This document does not implement tests, runtime checks, registry checks, or network validation.
