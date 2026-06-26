# BrainPack Compatibility Migration

Migration documentation is required before compatibility-breaking changes.

## Migration Required

Migration Required must be explicit in compatibility reports.

Allowed values:

- `No`
- `Yes`
- `Unknown`

## Migration Guide

A migration guide must include:

- Affected Component
- Current Version
- Target Version
- Breaking Changes
- Deprecated Features
- Required User Action
- Validation Steps

## Deprecated Features

Deprecated Features must document:

- Deprecation version
- Planned removal version when known
- Replacement when available
- Compatibility impact

## Breaking Changes

Breaking Changes must not ship without:

- RFC
- Migration Guide
- Acceptance
- Major version

## Non-Goals

This document does not implement migration tooling or automatic code changes.
