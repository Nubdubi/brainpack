# RFC-005: Provider Support Policy

Status: Accepted

Provider support changes must preserve provider independence.

## Scope

Provider support proposals may cover:

- Adding provider compatibility documentation.
- Updating provider adapter behavior.
- Updating SDK provider examples.
- Updating provider-specific validation expectations.

## Policy

No provider owns the BrainPack standard. Provider support must be derived from the same compiled project knowledge.

## Proposal Requirements

Provider support RFCs must include:

- Provider name.
- Compatibility impact.
- Context format impact.
- Determinism impact.
- Testing impact.
- Documentation impact.
- Version impact.

## Breaking Changes

Removing or incompatibly changing provider behavior requires RFC-003.

## Non-Goals

This policy does not add AI API integration, Cloud behavior, or provider-specific product features.
