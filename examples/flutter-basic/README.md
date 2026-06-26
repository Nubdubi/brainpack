# Flutter Basic Example

Minimal BrainPack example for a local Flutter project.

## Project Knowledge

- Keep platform-specific behavior documented.
- Keep generated context local.
- Do not include secrets in generated context.

## Generate Context

From the repository root:

```sh
./brainpack context --project-root examples/flutter-basic --provider generic
```

## Expected Files

- `expected/provider-context.example.json`
- `expected/metrics.json`
- `expected/validation.txt`

