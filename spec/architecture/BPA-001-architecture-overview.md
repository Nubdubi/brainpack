# BPA-001: Architecture Overview

Status: Draft  
Scope: Architecture specification  
Owner: BrainPack Foundation

## 1. System Overview

BrainPack is a local-first AI efficiency platform that compiles project knowledge into deterministic context, reducing AI token cost while preserving project understanding.

## 2. Core Components

### Project

A Project is the top-level boundary for BrainPack knowledge. It owns the Knowledge Units, compiled context outputs, local cache entries, and validation state for one repository, product, workspace, client engagement, team operating context, or long-running body of work.

### Brain

A Brain is the organized knowledge layer for a Project. It is composed of Knowledge Units, their relationships, metadata, and compiled context outputs.

### Knowledge Unit

A Knowledge Unit is the smallest reusable unit of project understanding. It represents one architecture rule, coding rule, business rule, decision, memory, workflow, capability, provider rule, dependency, security rule, testing rule, prompt rule, context note, intent, tool rule, or plugin rule.

### Knowledge Graph

A Knowledge Graph is the structured relationship layer over Knowledge Units. It describes dependencies, related units, shared scope, shared tags, provider compatibility, version lineage, source lineage, and Delta history.

The Knowledge Graph is a conceptual architecture layer in the initial Foundation scope. It does not require a full graph engine.

### Efficiency Pipeline

The Efficiency Pipeline is the ordered process that prepares project knowledge for compact, correct, deterministic context output. It applies collection, normalization, dependency resolution, duplicate removal, prioritization, Delta detection, Cache use, compression, compilation, provider optimization, and final context output.

### Context Compiler

The Context Compiler transforms project knowledge into task-ready context. It selects relevant Knowledge Units, includes required dependencies, applies priority ordering, removes duplicate or stale information, uses summaries when appropriate, respects provider compatibility, and produces Provider Context through a Provider Adapter.

### Provider Adapter

A Provider Adapter converts compiled project context into a provider-specific format while preserving the meaning of Knowledge Units. It handles provider-specific formatting, context limits, message structure, tool instruction format, and compatibility constraints.

### Reference CLI

The Reference CLI is the local command surface for deterministic BrainPack validation and reference operations. In the Foundation scope, it validates specification documents, schemas, interfaces, test documents, and architecture documents.

### SDK

The SDK is a future developer-facing integration surface for using BrainPack contracts and reference behavior from application code. It must follow BPP, BPS, BPI, BPT, and BPA documents.

### Future Runtime

The Future Runtime is a later execution layer for applying BrainPack behavior in running systems. It must remain compatible with the Foundation contracts and must not replace Project ownership of knowledge.

## 3. Data Flow

```text
Project
↓
Knowledge Units
↓
Knowledge Graph
↓
Efficiency Pipeline
↓
Context Compiler
↓
Provider Adapter
↓
AI Provider
```

### Project

The Project establishes the boundary for all knowledge. It determines which Brain, Knowledge Units, Cache entries, and validation rules apply.

### Knowledge Units

Knowledge Units capture reusable project understanding as individually identifiable records. They carry required fields such as `id`, `type`, `title`, `content`, `summary`, `priority`, `scope`, `source`, `version`, `tags`, `dependencies`, `relatedUnits`, `providerCompatibility`, `createdAt`, `updatedAt`, `confidence`, and `hash`.

### Knowledge Graph

The Knowledge Graph organizes Knowledge Units through dependencies and related units. It provides the relationship structure needed before context is optimized or compiled.

### Efficiency Pipeline

The Efficiency Pipeline prepares the graph-backed knowledge set for efficient use. It keeps required knowledge, removes unnecessary repetition, accounts for Deltas and Cache, and prepares content for compilation.

### Context Compiler

The Context Compiler produces task-ready context from the optimized knowledge set. It preserves required dependencies and provider compatibility metadata while minimizing unnecessary context.

### Provider Adapter

The Provider Adapter converts compiled context into Provider Context for a specific AI Provider. It does not change the BrainPack standard or the meaning of the Knowledge Units.

### AI Provider

The AI Provider receives provider-specific context generated from BrainPack knowledge. The provider consumes the context but does not own the standard, the Project, the Brain, or the Knowledge Units.

## 4. Efficiency Pipeline

The official Efficiency Pipeline is:

```text
Collect
↓
Normalize
↓
Resolve Dependencies
↓
Remove Duplicates
↓
Prioritize
↓
Delta Detection
↓
Cache
↓
Compress
↓
Compile
↓
Provider Optimization
↓
Output Context
```

### Collect

Collect gathers candidate Knowledge Units from the Project.

### Normalize

Normalize ensures the candidate Knowledge Units follow the required structure, field names, and expected representation.

### Resolve Dependencies

Resolve Dependencies includes Knowledge Units required by selected units through `dependencies`.

### Remove Duplicates

Remove Duplicates removes repeated or equivalent knowledge where doing so does not reduce correctness.

### Prioritize

Prioritize orders Knowledge Units by relevance, priority, scope, dependency requirements, and provider compatibility.

### Delta Detection

Delta Detection identifies changed Knowledge Units through version, metadata, dependency, confidence, scope, provider compatibility, or hash changes.

### Cache

Cache reuses valid compiled or intermediate knowledge representations when relevant inputs have not changed.

### Compress

Compress uses summaries or compact representations when full content is unnecessary or too large, while preserving operational meaning.

### Compile

Compile produces task-ready context from the selected, normalized, dependency-resolved, deduplicated, prioritized, cached, and compressed knowledge set.

### Provider Optimization

Provider Optimization adapts compiled context for provider-specific limits and formatting expectations through a Provider Adapter.

### Output Context

Output Context is the final Provider Context prepared for use by an AI Provider.

## 5. Knowledge Unit Lifecycle

```text
Knowledge Created
↓
Knowledge Updated
↓
Knowledge Validated
↓
Knowledge Indexed
↓
Knowledge Compiled
↓
Knowledge Cached
↓
Knowledge Reused
↓
Knowledge Deprecated
```

### Knowledge Created

Knowledge Created records a new Knowledge Unit with the required fields defined by BPP-001A and BPS.

### Knowledge Updated

Knowledge Updated changes an existing Knowledge Unit while preserving its stable `id` and updating version, timestamp, hash, and any affected metadata.

### Knowledge Validated

Knowledge Validated confirms that the Knowledge Unit conforms to the schema, interface, type set, required fields, and conformance test expectations.

### Knowledge Indexed

Knowledge Indexed makes the Knowledge Unit available to the Brain and Knowledge Graph through its `id`, `type`, `scope`, `tags`, `dependencies`, `relatedUnits`, source, version, provider compatibility, and hash.

### Knowledge Compiled

Knowledge Compiled means the Context Compiler has selected and transformed the Knowledge Unit into task-ready context.

### Knowledge Cached

Knowledge Cached stores a compiled or intermediate representation so repeated work can be avoided while the source Knowledge Unit and its dependencies remain unchanged.

### Knowledge Reused

Knowledge Reused means an existing Knowledge Unit is applied to a later task, workflow, provider context, or compiled output.

### Knowledge Deprecated

Knowledge Deprecated means the Knowledge Unit should no longer be selected for new compiled context unless explicitly required for historical compatibility.

## 6. Context Compiler

The Context Compiler has four architecture stages:

```text
Collect -> Normalize -> Optimize -> Compile
```

### Collect

Expected input:

- Project boundary
- Candidate Knowledge Unit IDs
- Task or workflow purpose
- Available Brain metadata

Expected output:

- Candidate Knowledge Units
- Initial dependency and related unit references

### Normalize

Expected input:

- Candidate Knowledge Units
- BPP and BPS contract expectations

Expected output:

- Contract-aligned Knowledge Units
- Consistent field names and metadata representation

### Optimize

Expected input:

- Normalized Knowledge Units
- Dependencies
- Related units
- Priority
- Scope
- Provider compatibility
- Delta and Cache state

Expected output:

- Ordered, dependency-complete, duplicate-reduced, provider-compatible knowledge set
- Efficiency Metrics where available

### Compile

Expected input:

- Optimized knowledge set
- Provider Adapter requirements

Expected output:

- Provider Context

This section defines architecture stages only. It does not define implementation, algorithms, AI logic, vector search, or provider execution.

## 7. Provider Adapter

Every AI provider receives provider-specific context generated from the same compiled knowledge.

No provider owns the standard. BrainPack standards are defined by BPP, BPS, BPI, BPT, and BPA documents. Provider Adapters may format, order, compress, or omit content only according to Context Compiler rules and provider compatibility metadata.

## 8. Local First

BrainPack Foundation is local-first.

- Everything must work without internet.
- Cloud is optional.
- Marketplace is optional.
- BrainHub is optional.
- The Project always owns its knowledge.

## 9. Initial Version Scope

### Included in v0.1

- BPE
- BPP
- BPS
- BPI
- BPT
- Reference Context Compiler
- Reference CLI
- Efficiency Metrics
- Local Cache

### Excluded from v0.1

- Marketplace
- Cloud
- BrainHub
- Federation
- Remote Registry
- GUI
- AI API Automation

## 10. Architecture Principles

- Specification before implementation.
- Deterministic output.
- Local-first.
- Provider independent.
- Minimal token usage.
- Backward compatible.
- Extensible.
- Versioned.
- Testable.
- Replaceable.

## 11. Future Evolution

Future phases:

- Runtime
- SDK
- Marketplace
- BrainHub
- Cloud
- Federation

