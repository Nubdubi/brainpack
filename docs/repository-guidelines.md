# BrainPack Repository Guidelines

## Source Of Truth

Source files live in `src/`. Generated artifacts are not source of truth.

## Dist Policy

Do not edit `dist/` manually. `dist/` is generated only by:

```sh
pnpm build
```

## Ignore Policy

Generated cache, context, reports, dependency folders, editor files, and temporary files must remain ignored.

## Package Hygiene

Every publishable package must include:

- `README.md`
- `LICENSE`
- `CHANGELOG.md`
- `package.json`
- `src/`
- `tests/`

## Compatibility

Public package names, APIs, and existing behavior must be preserved unless a major-version RFC and migration guide exist.
