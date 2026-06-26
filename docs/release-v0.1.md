# BrainPack v0.1.1 RC1 Release Checklist

## Release Criteria

- [x] Foundation documents are frozen.
- [x] Reference Contract v1 is frozen.
- [x] Reference Brain Engine passes local validation.
- [x] Quick Start and example projects are present.
- [x] Known limitations are documented.

## Testing Checklist

- [x] `pnpm typecheck`
- [x] `pnpm test`
- [x] `pnpm build`
- [x] `./brainpack spec validate`
- [x] `./brainpack release validate`
- [x] `./brainpack context`
- [x] `./brainpack context --json`

## Documentation Checklist

- [x] README describes current status.
- [x] Quick Start is available.
- [x] Reference Engine documentation is available.
- [x] v0.1 testing guide is available.
- [x] Benchmark methodology is available.
- [x] Release checklist is available.
- [x] Contributing guide is available.
- [x] Official Registry documentation is available.

## Specification Checklist

- [x] BPP documents are present.
- [x] BPS schemas are present.
- [x] BPI interfaces are present.
- [x] BPT documents are present.
- [x] BPA architecture document is present.
- [x] Reference Contract v1 is present.

## Reference Checklist

- [x] Reference pipeline order remains unchanged.
- [x] Engine behavior remains local-first.
- [x] No AI API integration is present.
- [x] No Cloud, Marketplace, BrainHub, GUI, remote registry, or protocol changes are present.
- [x] Official Brain Registry is local-only.

## Regression Checklist

- [x] Deterministic output remains stable for identical input.
- [x] Cache corruption does not crash the engine.
- [x] Empty projects produce valid output where possible.
- [x] Unsupported providers fall back safely.
- [x] Missing dependencies produce deterministic warnings.

## Known Limitations

- Collection is limited to `.brain/`, `spec/`, `docs/`, and `README.md`.
- Summaries use deterministic truncation only.
- Token usage is estimated.
- Duplicate removal only handles exact Knowledge Unit hash matches.
- Provider adapters share the same base format in v0.1.

## Future Work

- Runtime
- SDK
- Marketplace
- BrainHub
- Cloud
- Federation
