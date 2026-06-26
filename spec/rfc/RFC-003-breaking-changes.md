# RFC-003: Breaking Change Policy

Status: Accepted

BrainPack must not introduce breaking changes without a formal process.

## Breaking Change Definition

A breaking change is any change that can require existing users, plugins, SDK consumers, automation, or documentation workflows to change behavior.

Examples:

- Removing or renaming a public API.
- Changing a public schema or interface incompatibly.
- Changing deterministic output contracts.
- Changing plugin manifest requirements incompatibly.
- Changing CLI output relied on by automation.
- Removing supported providers, lifecycle states, or capability names.

## Required Conditions

No breaking change may be accepted without:

- RFC.
- Migration Guide.
- Acceptance.
- Major version.

## Migration Guide

The migration guide must describe:

- What changed.
- Who is affected.
- Required migration steps.
- Compatibility risks.
- Validation steps.

## Acceptance

Acceptance must include deterministic validation proving the migration path and new behavior.

## Version Impact

Breaking changes require a Major version.

## Emergency Changes

Security-related emergency changes still require an RFC record. The RFC may be written after the fix only when delay would expose users to material risk.
