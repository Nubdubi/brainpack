# BrainPack Reference Engine

The official Brain Engine contract is defined in [Reference Brain Engine Contract](../spec/reference/reference-engine.md).

The Brain Engine is the official reference implementation defined by BrainPack. It is not the only implementation. Other SDKs and languages may implement the same contract.

## Reference Contract Version

Reference Contract v1.

## Pipeline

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

The order is frozen for Reference Contract v1.

## Status

BrainPack Foundation is complete. BrainPack v0.1.1 RC1 hardens release consistency for the existing Reference Brain Engine.

## Running Context

```sh
./brainpack context
```

The command writes:

```text
.brain/context/provider-context.json
```

For machine-readable output:

```sh
./brainpack context --json
```

## Validation

```sh
pnpm typecheck
pnpm test
pnpm build
./brainpack spec validate
./brainpack release validate
```

## Known Limitations

- Collection is limited to local BrainPack project files.
- Summaries use deterministic truncation only.
- Token usage is estimated.
- Provider adapters share one base format in v0.1.
- No internet or AI API integration is used.
