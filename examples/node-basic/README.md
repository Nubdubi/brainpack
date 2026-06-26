# Node Basic Example

Minimal BrainPack example for a local Node.js project.

## Project Knowledge

- Keep CLI output deterministic.
- Validate local specs before release.
- Do not include secrets in generated context.

## Generate Context

From the repository root:

```sh
./brainpack context --project-root examples/node-basic --provider codex
```

## Expected Files

- `expected/provider-context.example.json`
- `expected/metrics.json`
- `expected/validation.txt`

