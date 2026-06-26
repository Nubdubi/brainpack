# BrainPack Publishing

## Publishing Checklist

1. Run `pnpm install`.
2. Run `pnpm typecheck`.
3. Run `pnpm test`.
4. Run `pnpm build`.
5. Run `./brainpack regression`.
6. Run `./brainpack benchmark`.
7. Run `./brainpack release validate`.
8. Confirm generated artifacts are not tracked by Git.

## npm Publication

Publishing invokes `prepublishOnly`, which runs:

```sh
pnpm build
```

## Package Metadata

Publishable packages must declare `files`, `exports`, `types` when applicable, `publishConfig`, repository metadata, homepage, bugs, keywords, and license.

## Excluded Artifacts

Tests, fixtures, coverage output, reports, benchmark output, internal docs, and generated BrainPack cache/context files are excluded from npm publication.
