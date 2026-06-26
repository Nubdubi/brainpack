# BrainPack Quick Start

This guide gets a new developer from install to generated context in under 10 minutes.

## 1. Install

From the repository root:

```sh
pnpm install
pnpm build
```

## 2. Initialize

BrainPack v0.1.1 is local-first. You can initialize an official local Starter Brain:

```sh
./brainpack init react
```

For a minimal project, create one or more local knowledge files:

```sh
mkdir -p docs
printf "# Project Notes\n\nUse deterministic local context.\n" > docs/project-notes.md
```

BrainPack collects local project knowledge from:

- `.brain/`
- `spec/`
- `docs/`
- `README.md`

## 3. Generate Context

```sh
./brainpack context
```

Expected output shape:

```text
Context generated
Provider: generic
Output Path: ...
Collected Units: ...
Optimized Units: ...
Duplicate Units Removed: ...
Estimated Tokens Before: ...
Estimated Tokens After: ...
Reduction %: ...
Cache Hit: ...
Delta Changed: ...
Warnings Count: ...
```

## 4. Validate

```sh
./brainpack spec validate
./brainpack release validate
```

This validates the required specification, schema, interface, test, architecture, and reference contract documents.

## Registry

List official local Starter Brains:

```sh
./brainpack registry
```

Search locally:

```sh
./brainpack search react
```

## 5. Measure Efficiency

Run:

```sh
./brainpack context --json
```

Read:

- `estimatedTokenCount`
- `includedUnitCount`
- `duplicateUnitCount`
- `cacheHit`
- `deltaChanged`

Token usage is estimated from text length in v0.1.

## 6. Run Tests

```sh
pnpm typecheck
pnpm test
pnpm build
```

## 7. Read Generated Context

Open:

```text
.brain/context/provider-context.json
```

This file contains the provider context generated from local project knowledge.
