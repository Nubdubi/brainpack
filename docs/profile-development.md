# Profile Development

BrainPack Profiles must remain deterministic.

## Rules

- Do not add prompts.
- Do not add AI logic.
- Do not call provider APIs.
- Do not use networking.
- Do not infer undocumented behavior.
- Use only existing Knowledge Units.
- Keep ordering stable.
- Keep profile metadata provider-independent.

## Required Fields

Every profile must define:

- `id`
- `name`
- `description`
- `priorityKnowledgeTypes`
- `preferredContextSections`
- `optimizationWeights`
- `compressionStrategy`
- `ordering`
- `excludedKnowledgeTypes`
- `maximumContextBudget`

## Validation

Profiles are validated through package tests, CLI smoke tests, and release validation.

```sh
pnpm --filter @brainpack/profiles test
brainpack profiles
brainpack profile show codex
```

## Compatibility

Profiles customize context preference only. They must not require changes to BPP, BPS, BPI, BPT, BPA, the Reference Engine, Detector, Extractor, Plugin Runtime, Optimizer, SDK, or plugins.
