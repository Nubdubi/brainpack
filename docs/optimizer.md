# BrainPack Optimizer

BrainPack Optimizer is a deterministic Knowledge Unit optimization pipeline.

It does not use AI, networking, cloud services, detector changes, extractor changes, Plugin Runtime changes, SDK changes, or Reference Engine changes.

## Pipeline

```text
Knowledge Units
↓
Intent Filter
↓
Capability Filter
↓
Dependency Resolver
↓
Duplicate Removal
↓
Priority Ordering
↓
Compression
↓
Provider Adapter
```

## CLI

```sh
brainpack optimize
brainpack optimize --intent bug_fix
brainpack optimize --intent architecture
brainpack optimize --json
brainpack optimize --report
```

## Intents

Supported intents:

- `bug_fix`
- `feature`
- `refactor`
- `architecture`
- `testing`
- `documentation`
- `security`
- `performance`
- `deployment`
- `general`

## Report

The optimizer reports original Knowledge Units, selected Knowledge Units, removed Knowledge Units, estimated tokens before, estimated tokens after, reduction percentage, and deterministic reasons.
