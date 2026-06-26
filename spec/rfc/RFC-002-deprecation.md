# RFC-002: Deprecation Policy

Status: Accepted

BrainPack deprecations must be explicit, documented, and versioned.

## Deprecation Requirements

A deprecation requires:

- RFC.
- Reason for deprecation.
- Affected area.
- Replacement path, if one exists.
- Migration guide.
- Acceptance criteria.
- Target removal version, if known.

## Deprecation Lifecycle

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

## Deprecation Notice

Deprecation notices must identify:

- Deprecated behavior.
- First version where the deprecation appears.
- Earliest version where removal may happen.
- Migration guidance.

## Removal

Removing a deprecated public contract is a breaking change and must follow RFC-003.

## Non-Goals

This policy does not remove any existing BrainPack behavior.
