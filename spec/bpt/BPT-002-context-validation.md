# BPT-002: Context Validation

Status: Draft  
Scope: Conformance documentation

## Purpose

Validate that Context and Provider Context data conform to the minimum BrainPack contracts.

## Required Context Checks

1. The value is an object.
2. `id`, `projectId`, and `purpose` are non-empty strings.
3. `unitIds` is an array of unique Knowledge Unit IDs.
4. `createdAt` is a date-time string.

## Required Provider Context Checks

1. The value is an object.
2. `id`, `contextId`, `provider`, and `content` are non-empty strings.
3. `unitIds` is an array of unique Knowledge Unit IDs.
4. `createdAt` is a date-time string.

## Non-Goals

This test does not validate provider APIs, model behavior, tokenization accuracy, or context ranking.

