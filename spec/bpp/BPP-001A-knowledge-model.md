# BPP-001A: Knowledge Model

Status: Draft  
Scope: Specification only  
Owner: BrainPack

## Purpose

This document defines the BrainPack knowledge model.

The smallest internal unit in BrainPack is the **Knowledge Unit**. A Knowledge Unit represents one reusable piece of project understanding, such as an architecture rule, coding rule, business rule, decision, memory, workflow, capability, provider rule, dependency, security rule, testing rule, prompt rule, or context note.

This specification defines the model that future BrainPack systems must follow. It does not implement a graph engine, vector search, AI logic, provider execution, or any product feature.

## Model Flow

BrainPack knowledge flows through the following chain:

```text
Project -> Knowledge Units -> Knowledge Graph -> Context Compiler -> Provider Context
```

1. A **Project** owns the reusable understanding for one codebase, workspace, product, or operating context.
2. The project is described as many **Knowledge Units**.
3. Knowledge Units and their relationships form a **Knowledge Graph**.
4. The **Context Compiler** selects, orders, compresses, and adapts relevant Knowledge Units.
5. The result is **Provider Context** suitable for a specific provider through a **Provider Adapter**.

## Core Concepts

### Project

A Project is the top-level boundary for BrainPack knowledge.

A Project may represent:

- A software repository
- A product
- A workspace
- A client engagement
- A team operating context
- A long-running body of work

Each Project owns a set of Knowledge Units. Knowledge must not be assumed to apply across projects unless explicitly shared or imported.

### Brain

A Brain is the organized knowledge layer for a Project.

The Brain is not a model, chatbot, or provider. It is the project-specific knowledge base composed of Knowledge Units, their relationships, metadata, and compiled context outputs.

### Knowledge Unit

A Knowledge Unit is the smallest reusable unit of project understanding.

A Knowledge Unit must be:

- Independently identifiable
- Reusable across future tasks
- Specific enough to preserve meaning
- Structured enough to be compiled into context
- Traceable to a source when possible

Examples include:

- Architecture rule
- Coding rule
- Business rule
- Decision
- Memory
- Workflow
- Capability
- Provider rule
- Dependency
- Security rule
- Testing rule
- Prompt rule
- Context note

### Knowledge Graph

A Knowledge Graph is the structured relationship layer over Knowledge Units.

The Knowledge Graph describes how units depend on, relate to, or reinforce one another. It is a conceptual model in this specification.

This specification does not require or define:

- A full graph engine
- Graph traversal algorithms
- Vector search
- Embedding storage
- AI reasoning logic

### Context

Context is the selected project knowledge supplied to a provider, agent, tool, or workflow for a task.

Context may include raw Knowledge Unit content, summaries, metadata, dependency information, compatibility rules, or compiled task-specific instructions.

### Context Compiler

The Context Compiler is the component responsible for transforming project knowledge into task-ready context.

The Context Compiler may:

- Select relevant Knowledge Units
- Include required dependencies
- Apply priority ordering
- Remove duplicate or stale information
- Use summaries when full content is too large
- Respect provider compatibility constraints
- Produce provider-specific output through a Provider Adapter

This specification defines the role only. It does not implement compiler logic.

### Efficiency

Efficiency is the degree to which BrainPack provides enough relevant knowledge for a task while minimizing unnecessary context.

Efficiency is measured conceptually by:

- Relevance of included Knowledge Units
- Omission of unrelated Knowledge Units
- Compression through summaries when appropriate
- Reuse of stable cached knowledge
- Minimal provider-specific formatting overhead

Efficiency must not reduce correctness. Required rules, dependencies, and security constraints must not be removed solely to save space.

### Delta

A Delta is a recorded change in knowledge.

A Delta may represent:

- A new Knowledge Unit
- A change to Knowledge Unit content
- A version change
- A dependency change
- A confidence change
- A scope change
- A provider compatibility change

Deltas allow BrainPack systems to reason about what changed without rebuilding all knowledge from scratch.

### Cache

A Cache is a stored compiled or intermediate representation of knowledge used to avoid repeated work.

Examples include:

- Compiled context for a repeated workflow
- Resolved dependency sets
- Provider-specific formatted context
- Hash-indexed Knowledge Unit snapshots

Cached data must be invalidated when relevant Knowledge Units, dependencies, provider rules, or compatibility metadata change.

### Provider Adapter

A Provider Adapter converts compiled project context into a provider-specific format.

A Provider Adapter may account for:

- Token or context limits
- Provider-specific message structure
- Tool instruction format
- Prompt formatting expectations
- Compatibility with models, APIs, or agent runtimes

Provider Adapters must not change the meaning of Knowledge Units. They may format, order, compress, or omit only according to Context Compiler rules and provider compatibility metadata.

## Knowledge Unit Schema

Every Knowledge Unit must support the following fields.

| Field | Required | Description |
| --- | --- | --- |
| `id` | Yes | Stable unique identifier for the Knowledge Unit within a Project. |
| `type` | Yes | The Knowledge Unit type. Must be one of the defined types in this specification. |
| `title` | Yes | Short human-readable name. |
| `content` | Yes | Full reusable knowledge content. |
| `summary` | Yes | Short compressed form suitable for compact context. |
| `priority` | Yes | Relative importance for selection and ordering. |
| `scope` | Yes | Boundary where the unit applies, such as project, package, file, workflow, provider, or team. |
| `source` | Yes | Origin of the knowledge, such as user input, file path, decision record, issue, commit, meeting note, or generated extraction. |
| `version` | Yes | Version of the Knowledge Unit content or schema representation. |
| `tags` | Yes | Searchable labels for classification and filtering. |
| `dependencies` | Yes | Knowledge Unit IDs that must be included or understood before this unit. |
| `relatedUnits` | Yes | Knowledge Unit IDs that are relevant but not required dependencies. |
| `providerCompatibility` | Yes | Provider, model, tool, or runtime compatibility metadata. |
| `createdAt` | Yes | Creation timestamp. |
| `updatedAt` | Yes | Last update timestamp. |
| `confidence` | Yes | Confidence level for correctness or stability. |
| `hash` | Yes | Content hash used for change detection, cache invalidation, and integrity checks. |

## Knowledge Unit Field Rules

### `id`

The `id` must be stable across edits. It should not be derived from the title alone because titles may change.

### `type`

The `type` must match one defined Knowledge Unit type.

### `title`

The `title` should be concise and readable. It should identify the unit without requiring the full content.

### `content`

The `content` contains the full reusable knowledge. It should be clear enough to apply without relying on hidden context.

### `summary`

The `summary` is a compact version of the content. It should preserve the operational meaning of the unit.

### `priority`

The `priority` indicates relative importance for compilation. Higher priority units are more likely to be included when context space is limited.

Priority does not override dependency requirements, security constraints, or explicit task relevance.

### `scope`

The `scope` defines where the Knowledge Unit applies.

Examples:

- `project`
- `repository`
- `package`
- `module`
- `file`
- `workflow`
- `provider`
- `team`
- `task`

### `source`

The `source` records where the knowledge came from. Generated knowledge should retain the source material it was derived from when available.

### `version`

The `version` tracks meaningful changes to the Knowledge Unit. It may be independent from the global BrainPack version.

### `tags`

The `tags` field supports filtering, grouping, and discovery.

### `dependencies`

The `dependencies` field lists Knowledge Unit IDs required for correct use of this unit.

### `relatedUnits`

The `relatedUnits` field lists Knowledge Unit IDs that are useful but not required.

### `providerCompatibility`

The `providerCompatibility` field describes where the unit can be used.

Examples:

- Supported provider names
- Unsupported provider names
- Model constraints
- Tool runtime constraints
- Context size constraints
- Formatting requirements

### `createdAt` and `updatedAt`

Timestamps must be machine-readable and should use ISO 8601 format.

### `confidence`

The `confidence` field records how reliable the Knowledge Unit is.

Confidence may be represented as a numeric value, enum, or structured object in future implementation specifications. This specification requires only that the field exist and be interpretable.

### `hash`

The `hash` field identifies the current content state of the Knowledge Unit.

The hash is used for:

- Delta detection
- Cache invalidation
- Integrity checks
- Duplicate detection

## Knowledge Unit Types

The following types are defined:

| Type | Meaning |
| --- | --- |
| `architecture` | System structure, boundaries, design principles, or architectural constraints. |
| `coding_rule` | Code style, implementation rule, naming convention, or local engineering practice. |
| `business_rule` | Product, domain, billing, compliance, or operational business rule. |
| `decision` | Recorded decision and its rationale. |
| `memory` | Durable project fact or remembered preference. |
| `workflow` | Repeatable process, task sequence, release flow, or operating procedure. |
| `capability` | Known project, tool, package, platform, or system capability. |
| `provider` | Rule or fact about a provider, model, API, runtime, or integration surface. |
| `dependency` | Dependency relationship, library rule, package constraint, or external requirement. |
| `security` | Security requirement, threat model note, access rule, secret handling rule, or vulnerability constraint. |
| `testing` | Test strategy, coverage rule, fixture rule, verification command, or quality gate. |
| `prompt` | Prompting rule, instruction pattern, agent behavior rule, or context formatting rule. |
| `context` | Context note, situational fact, task boundary, or information needed for compilation. |
| `intent` | User, project, product, or workflow intent that should guide future decisions. |
| `tool` | Tool usage rule, CLI behavior, automation capability, or tool constraint. |
| `plugin` | Plugin capability, plugin rule, extension metadata, or plugin compatibility note. |

## Graph Relationships

Knowledge Units may be connected through:

- Required dependencies
- Related units
- Shared scope
- Shared tags
- Provider compatibility
- Version lineage
- Source lineage
- Delta history

Only `dependencies` and `relatedUnits` are required fields in this specification. Other relationships may be derived by future systems.

## Provider Context

Provider Context is the compiled output sent to a provider.

Provider Context should preserve:

- Relevant project rules
- Required dependencies
- Applicable constraints
- Provider compatibility requirements
- Enough source and confidence metadata to support correct use

Provider Context should avoid:

- Irrelevant project knowledge
- Duplicate rules
- Stale versions
- Provider-incompatible instructions
- Unnecessary implementation detail

## Non-Goals

BPP-001A does not define or implement:

- A full graph engine
- Vector search
- Embeddings
- AI reasoning logic
- Provider execution logic
- Product UI
- Storage engine internals
- Synchronization protocol
- Ranking algorithm

## Compliance Requirements

Future BrainPack systems that create, store, compile, or adapt project knowledge must preserve the Knowledge Unit as the smallest internal unit.

Systems may add implementation-specific fields only if the required fields remain available and semantically intact.

Systems must not collapse unrelated project understanding into a single Knowledge Unit when separate units would improve reuse, traceability, or context efficiency.

