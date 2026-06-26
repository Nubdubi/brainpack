# BrainPack Release Process

## Development Workflow

1. Install dependencies with `pnpm install`.
2. Make source changes in `src/` whenever the package has TypeScript source.
3. Keep tests in package `tests/` or existing package test locations.
4. Do not edit generated `dist/` files manually.

## Build Workflow

Run the standard validation sequence before release:

```sh
pnpm install
pnpm typecheck
pnpm test
pnpm build
./brainpack release validate
```

## Release Workflow

1. Confirm the release version in `VERSION`.
2. Confirm package versions match `VERSION`.
3. Run regression and benchmark validation.
4. Run release validation.
5. Publish only after `prepublishOnly` completes successfully.

## Versioning Policy

BrainPack follows semantic versioning. Patch releases are for compatible fixes and hygiene updates. Minor releases add compatible functionality. Major releases require an RFC and migration documentation.
