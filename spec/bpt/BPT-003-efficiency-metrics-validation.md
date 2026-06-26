# BPT-003: Efficiency Metrics Validation

Status: Draft  
Scope: Conformance documentation

## Purpose

Validate that Efficiency Metrics data conforms to `spec/bps/efficiency-metrics.schema.json`.

## Required Checks

1. The value is an object.
2. `contextId` is a non-empty string.
3. `includedUnitCount`, `omittedUnitCount`, `duplicateUnitCount`, and `estimatedTokenCount` are non-negative integers.
4. `computedAt` is a date-time string.

## Non-Goals

This test does not define a scoring algorithm, ranking algorithm, provider cost model, vector search, or AI logic.

