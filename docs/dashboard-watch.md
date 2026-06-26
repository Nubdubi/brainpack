# Dashboard Watch Mode

`brainpack dashboard --watch` refreshes the dashboard when local project files change.

Watch mode is local-only. It does not use networking, cloud services, AI APIs, or remote registries.

## Behavior

In an interactive terminal:

```sh
brainpack dashboard --watch
```

BrainPack checks project file modification times and refreshes the dashboard when they change.

In a non-interactive environment, watch mode renders one snapshot and exits with a note that an interactive terminal is required.

## Ignored Paths

Watch mode ignores generated and dependency-heavy directories:

- `.brain`
- `node_modules`
- `dist`
- `.git`

## Output

Watch mode uses the same dashboard sections as normal dashboard output. It reuses existing BrainPack commands and does not introduce new analysis.
