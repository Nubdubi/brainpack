# BrainPack Lab

The BrainPack Lab continuously verifies BrainPack against minimal reference projects.

## Directory Layout

```text
brainpack-lab/
  projects/
  expected/
  benchmarks/
  reports/
```

## Reference Projects

The lab includes:

- Flutter
- Next.js
- React
- Node.js
- FastAPI
- Python
- Go
- C#
- Arduino
- Unity
- Godot
- Rust

## Golden Outputs

Each project has deterministic expected outputs:

- `detect.json`
- `knowledge.json`
- `provider-context.json`
- `metrics.json`

## Commands

```text
brainpack regression
brainpack benchmark
```

The lab does not modify BrainPack specifications, contracts, the Brain Engine, Detector behavior, or Extractor behavior.
