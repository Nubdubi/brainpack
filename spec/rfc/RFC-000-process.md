# RFC-000: BrainPack RFC Process

Status: Accepted

The BrainPack RFC process defines how BrainPack evolves after the Foundation, Reference Engine, Detector, Extractor, Plugin Standard, PDK, Acceptance Suite, and SDK are frozen.

This process is documentation-only. It does not add product features or modify existing specifications.

## RFC Lifecycle

```text
Draft
↓
Discussion
↓
Accepted
↓
Implemented
↓
Released
↓
Deprecated
↓
Archived
```

## Lifecycle Definitions

- Draft: The proposal is being written and has no standing.
- Discussion: Maintainers, reviewers, contributors, plugin authors, and the community may review the proposal.
- Accepted: Maintainers have approved the proposal for implementation.
- Implemented: The proposal has corresponding changes in the project.
- Released: The implemented proposal is included in a released BrainPack version.
- Deprecated: The proposal or behavior is being phased out.
- Archived: The proposal is closed for historical reference.

## Proposal Categories

- Specification
- Reference Engine
- SDK
- Plugin API
- Plugin Standard
- Documentation
- Acceptance Suite
- PDK
- Governance

## Required RFC Sections

Every RFC must include:

- Title
- Status
- Category
- Summary
- Motivation
- Scope
- Non-Goals
- Compatibility
- Migration Plan
- Acceptance Criteria
- Version Impact
- Decision

## Decision Process

Maintainers decide whether an RFC moves from Discussion to Accepted. Reviewers provide technical review. Contributors and plugin authors may provide implementation and ecosystem feedback. The community may provide use-case feedback.

Consensus is preferred. If consensus cannot be reached, maintainers may call a documented vote.

## Voting

Voting is documented only. A vote must record:

- RFC identifier
- Date
- Eligible voters
- Votes
- Final decision
- Rationale

## Foundation Freeze

Frozen BrainPack areas must not be modified without an accepted RFC that follows the relevant compatibility and breaking-change policies.
