# Contributing to BrainPack

BrainPack v0.1 is focused on the frozen Foundation and Reference Contract v1.
Current release candidate: v0.1.1 RC1.

## Coding Style

- Use TypeScript for the reference implementation.
- Keep behavior deterministic for identical input.
- Keep implementation local-first.
- Prefer small, focused modules.
- Do not add AI API integration, Cloud, Marketplace, BrainHub, GUI, remote registry, or protocol behavior.

## Specification Workflow

- Do not modify frozen BPP, BPS, BPI, BPT, BPA, or Reference Contract v1 documents during v0.1 release preparation.
- Any future specification change must be documented before implementation.
- Terminology must remain aligned with BPP-001A.

## Reference Implementation Workflow

- Keep the Reference Contract v1 pipeline order unchanged:

```text
Collect -> Normalize -> Resolve -> Optimize -> Compile -> Provider Adapt -> Output
```

- Do not introduce new engine concepts during release preparation.
- Keep cache and context output deterministic.

## Testing Workflow

Run:

```sh
pnpm typecheck
pnpm test
pnpm build
./brainpack spec validate
./brainpack release validate
./brainpack context
```

Use fixtures under `tests/fixtures/` for edge cases.

## Release Workflow

1. Review `docs/release-v0.1.md`.
2. Run all validation commands.
3. Confirm generated context output is valid JSON.
4. Confirm examples have README, expected context output, expected metrics, and expected validation notes.
5. Record known limitations without adding new features.
