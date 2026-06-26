# BPT-001: Knowledge Unit Validation

Status: Draft  
Scope: Conformance documentation

## Purpose

Validate that a Knowledge Unit conforms to BPP-001A and `spec/bps/knowledge-unit.schema.json`.

## Required Checks

1. The value is an object.
2. All required Knowledge Unit fields are present.
3. `type` is one of the official Knowledge Unit types.
4. `id`, `title`, `content`, `summary`, `scope`, `source`, `version`, and `hash` are non-empty strings.
5. `priority` is an integer from 0 through 100.
6. `tags`, `dependencies`, and `relatedUnits` are arrays of unique strings.
7. `providerCompatibility` is an object.
8. `createdAt` and `updatedAt` are date-time strings.
9. `confidence` is a number from 0 through 1.

## Non-Goals

This test does not validate graph traversal, vector search, provider execution, or AI behavior.

