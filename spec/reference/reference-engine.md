# Reference Brain Engine Contract

Status: Draft  
Contract: Reference Contract v1  
Scope: Reference implementation architecture  
Owner: BrainPack

## Purpose

The Brain Engine is the official reference implementation contract defined by BrainPack.

The Brain Engine is not the only implementation. Other SDKs and languages may implement the same contract if they preserve the required inputs, outputs, deterministic behavior, local-first operation, and pipeline order defined here.

This document defines architecture only. It does not implement logic.

## Contract Version

This specification defines **Reference Contract v1**.

Future versions must preserve backward compatibility with Reference Contract v1 unless a later specification explicitly defines a compatible migration path.

## Brain Engine Pipeline

The Reference Contract v1 pipeline is frozen in this order:

```text
Collect
↓
Normalize
↓
Resolve
↓
Optimize
↓
Compile
↓
Provider Adapt
↓
Output
```

Implementations must not reorder these stages when claiming compatibility with Reference Contract v1.

## Stage Responsibilities

### Collector

Purpose:

Collect candidate project knowledge for a requested compilation.

Input:

- Project
- Optional Context purpose
- Available Knowledge Unit IDs

Output:

- KnowledgeUnit[]

Required behavior:

- Read Knowledge Units owned by the Project.
- Preserve Knowledge Unit identity.
- Preserve source, version, confidence, dependencies, relatedUnits, providerCompatibility, and hash fields.
- Return deterministic results for identical input.

Non-goals:

- Do not rank Knowledge Units.
- Do not compile context.
- Do not call an AI Provider.
- Do not perform vector search.

Failure conditions:

- Project is missing.
- Required Knowledge Unit data is missing.
- A requested Knowledge Unit ID cannot be found.
- Knowledge Unit data cannot be read locally.

Deterministic requirements:

- Identical Project input and requested Knowledge Unit IDs must produce the same KnowledgeUnit[] output order and content.

### Normalizer

Purpose:

Normalize collected Knowledge Units into contract-aligned representation.

Input:

- KnowledgeUnit[]

Output:

- KnowledgeUnit[]

Required behavior:

- Preserve all required Knowledge Unit fields.
- Ensure field names match BPP-001A, BPS, and BPI.
- Preserve stable `id` values.
- Preserve Knowledge Unit type values.
- Return deterministic normalized output for identical input.

Non-goals:

- Do not create new knowledge.
- Do not infer missing business rules.
- Do not modify BPP, BPS, BPI, BPT, or BPA concepts.
- Do not call an AI Provider.

Failure conditions:

- A Knowledge Unit is missing a required field.
- A Knowledge Unit has an unsupported `type`.
- Required metadata cannot be represented without changing meaning.

Deterministic requirements:

- Identical KnowledgeUnit[] input must produce identical normalized KnowledgeUnit[] output.

### Resolver

Purpose:

Resolve required relationships before optimization.

Input:

- Project
- KnowledgeUnit[]

Output:

- KnowledgeUnit[]

Required behavior:

- Include Knowledge Units required by `dependencies`.
- Preserve `relatedUnits` as related but not required.
- Preserve Project boundary.
- Return deterministic dependency-complete output for identical input.

Non-goals:

- Do not implement a full graph engine.
- Do not perform graph traversal beyond required dependency resolution for the selected set.
- Do not use vector search.
- Do not call an AI Provider.

Failure conditions:

- A required dependency cannot be found.
- A dependency refers outside the Project without explicit Project knowledge ownership.
- A dependency cycle cannot be represented deterministically.

Deterministic requirements:

- Identical Project and KnowledgeUnit[] input must produce identical resolved KnowledgeUnit[] output.

### Optimizer

Purpose:

Prepare resolved knowledge for efficient compilation.

Input:

- KnowledgeUnit[]
- Provider compatibility target when available
- Cache state when available

Output:

- KnowledgeUnit[]
- EngineMetrics

Required behavior:

- Remove duplicates only when correctness is preserved.
- Prioritize according to Knowledge Unit priority, scope, dependencies, and providerCompatibility.
- Account for Delta and Cache state where available.
- Preserve required security, dependency, and provider compatibility constraints.
- Return deterministic optimized output for identical input.

Non-goals:

- Do not define a scoring algorithm.
- Do not implement AI logic.
- Do not implement vector search.
- Do not change Knowledge Unit meaning.

Failure conditions:

- Required Knowledge Units conflict in a way that cannot be represented.
- Provider compatibility excludes all required Knowledge Units.
- Cache state is invalid and cannot be ignored safely.

Deterministic requirements:

- Identical resolved KnowledgeUnit[] input and identical Cache state must produce identical optimized KnowledgeUnit[] and EngineMetrics output.

### Compiler

Purpose:

Compile optimized knowledge into provider-independent compiled context.

Input:

- Project
- KnowledgeUnit[]
- EngineMetrics when available

Output:

- CompiledContext

Required behavior:

- Produce deterministic compiled context.
- Preserve required dependencies and constraints.
- Use summaries or compact content only when meaning is preserved.
- Preserve enough metadata for Provider Adapter use.

Non-goals:

- Do not perform provider-specific formatting.
- Do not call an AI Provider.
- Do not automate an AI API.
- Do not create a GUI.

Failure conditions:

- Required context cannot fit within the target constraints without losing correctness.
- Required Knowledge Unit content is invalid.
- CompiledContext cannot preserve required dependencies or constraints.

Deterministic requirements:

- Identical Project, optimized KnowledgeUnit[], and EngineMetrics input must produce identical CompiledContext output.

### Provider Adapter

Purpose:

Convert CompiledContext into provider-specific ProviderContext.

Input:

- CompiledContext
- Provider compatibility target

Output:

- ProviderContext

Required behavior:

- Preserve the meaning of compiled knowledge.
- Apply provider-specific formatting and limits.
- Respect providerCompatibility metadata.
- Return deterministic ProviderContext for identical input.

Non-goals:

- Do not let any provider own the standard.
- Do not call an AI Provider.
- Do not add provider-specific knowledge outside the compiled knowledge contract.
- Do not implement AI logic.

Failure conditions:

- Provider compatibility target is unsupported.
- Provider limits cannot be satisfied without losing required meaning.
- ProviderContext cannot be generated deterministically.

Deterministic requirements:

- Identical CompiledContext and provider target input must produce identical ProviderContext output.

## Engine Contract

The following interfaces define expected input and output only. They do not define implementation logic.

### BrainEngine

Input:

- Project
- Optional Context purpose
- Optional provider target
- Optional Knowledge Unit IDs

Output:

- EngineResult

### ContextCompiler

Input:

- Project
- KnowledgeUnit[]
- Optional EngineMetrics

Output:

- CompiledContext

### KnowledgeCollector

Input:

- Project
- Optional Knowledge Unit IDs
- Optional Context purpose

Output:

- KnowledgeUnit[]

### KnowledgeNormalizer

Input:

- KnowledgeUnit[]

Output:

- KnowledgeUnit[]

### KnowledgeResolver

Input:

- Project
- KnowledgeUnit[]

Output:

- KnowledgeUnit[]

### KnowledgeOptimizer

Input:

- KnowledgeUnit[]
- Optional provider target
- Optional Cache state

Output:

- KnowledgeUnit[]
- EngineMetrics

### ProviderAdapter

Input:

- CompiledContext
- Provider compatibility target

Output:

- ProviderContext

## Data Contracts

### Project

Project is the top-level boundary for BrainPack knowledge.

Expected use:

- Defines the Brain ownership boundary.
- Owns Knowledge Units.
- Owns local Cache and validation state.

### KnowledgeUnit[]

KnowledgeUnit[] is the ordered set of Knowledge Units processed by the Brain Engine.

Expected use:

- Each Knowledge Unit must conform to BPP-001A, BPS, and BPI.
- The array order must be deterministic for identical input.

### CompiledContext

CompiledContext is provider-independent compiled context produced by the Compiler.

Expected fields:

- `id`
- `unitIds`
- `purpose`
- `content`
- `metrics`
- `createdAt`

### ProviderContext

ProviderContext is provider-specific context produced by a Provider Adapter.

Expected use:

- It is generated from CompiledContext.
- It is prepared for one provider target.
- It preserves the meaning of the compiled knowledge.

### EngineResult

EngineResult is the final Brain Engine output.

Expected fields:

- `projectId`
- `providerContext`
- `metrics`
- `warnings`

### EngineMetrics

EngineMetrics records deterministic engine measurements.

Expected fields:

- `contextId`
- `includedUnitCount`
- `omittedUnitCount`
- `duplicateUnitCount`
- `estimatedTokenCount`
- `computedAt`

## Determinism

Identical input MUST generate identical output.

This applies to:

- Collected KnowledgeUnit[] output
- Normalized KnowledgeUnit[] output
- Resolved KnowledgeUnit[] output
- Optimized KnowledgeUnit[] output
- CompiledContext output
- ProviderContext output
- EngineResult output
- EngineMetrics output

Any implementation-specific ordering must be stable and repeatable.

## Local First

The Brain Engine must work without internet.

Required local-first behavior:

- Read Project knowledge locally.
- Validate contracts locally.
- Compile context locally.
- Use Cache locally.
- Produce ProviderContext without requiring network access.

Cloud, Marketplace, BrainHub, remote registry behavior, AI API automation, and provider execution are outside Reference Contract v1.

## Extension Points

Reference Contract v1 freezes the required pipeline order.

Future stages may be added only by future compatible contract versions. A future stage must not break compatibility when:

- Existing Reference Contract v1 inputs remain valid.
- Existing Reference Contract v1 outputs remain valid.
- Existing stage order remains understandable.
- Deterministic behavior is preserved.
- Local-first operation is preserved.
- BPP, BPS, BPI, BPT, and BPA contracts remain valid.

Future stages must be documented before implementation.

## Versioning

The Brain Engine Contract is **Reference Contract v1**.

Future versions must preserve backward compatibility with:

- BPP-001A Knowledge Model
- BPS JSON Schemas
- BPI TypeScript interfaces
- BPT conformance test documentation
- BPA-001 Architecture Overview
- Reference Contract v1 inputs and outputs

## Non-Goals

Reference Contract v1 does not define or implement:

- Marketplace
- Cloud
- BrainHub
- Federation
- Remote Registry
- GUI
- AI API Automation
- Provider execution
- Full graph engine
- Vector search
- AI logic
