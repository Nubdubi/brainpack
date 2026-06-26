# CLI Components

BrainPack CLI UI components live in `packages/cli-ui`.

## Components

- `renderer.ts`: header, footer, and section rendering.
- `box.ts`: rules and wrapping.
- `icons.ts`: canonical icon set.
- `table.ts`: aligned table rendering.
- `progress.ts`: deterministic static progress bars.
- `status.ts`: status labels.
- `score.ts`: score bars and labels.
- `theme.ts`: shared width and repository settings.

## Status

Supported statuses:

```text
[PASS]
[FAIL]
[WARNING]
[INFO]
[SKIPPED]
[UNKNOWN]
```

## Score

Example:

```text
100/100 ████████████████████ 100% Outstanding
```

Labels:

- Poor
- Fair
- Good
- Excellent
- Outstanding

## Progress

Progress is static only:

```text
████████████████░░░░ 79%
```

No animation or timers are used.
