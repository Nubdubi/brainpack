# Next.js Basic Example

Minimal BrainPack example for a local Next.js project.

## Project Knowledge

- Use deterministic local context.
- Keep app routes small and testable.
- Do not include secrets in generated context.

## Generate Context

From the repository root:

```sh
./brainpack context --project-root examples/nextjs-basic --provider codex
```

## Expected Files

- `expected/provider-context.example.json`
- `expected/metrics.json`
- `expected/validation.txt`

