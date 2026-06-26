# BrainPack Benchmarks

BrainPack benchmarks are produced by the BrainPack Lab.

## Command

```text
brainpack benchmark
```

The command evaluates every project in `brainpack-lab/projects/` and writes:

- `brainpack-lab/benchmarks/benchmark.json`
- `brainpack-lab/benchmarks/benchmark.md`
- `brainpack-lab/reports/benchmark.json`
- `brainpack-lab/reports/benchmark.md`
- `brainpack-lab/reports/badge.json`

## Metrics

The benchmark report records:

- Knowledge Units.
- Context Size.
- Estimated Tokens.
- Detection Confidence.
- Extraction Time.
- Acceptance Score.

## Reproducibility

Benchmarks must be run locally from a built workspace:

```text
pnpm build
brainpack benchmark
```

Benchmark reports are deterministic except where a future benchmark explicitly records real elapsed time. The current lab keeps `extractionTimeMs` fixed at `0` so regression and release checks remain stable.
