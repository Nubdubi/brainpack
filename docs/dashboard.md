# BrainPack Dashboard

`brainpack dashboard` renders a terminal dashboard from existing BrainPack command outputs.

It reuses:

- `brainpack analyze`
- `brainpack explain`
- `brainpack optimize`
- `brainpack certify`
- `brainpack plugins --debug`
- `brainpack release validate`

The dashboard does not add analysis, AI behavior, networking, cloud behavior, or new project detection rules.

## Usage

```sh
brainpack dashboard
brainpack dashboard --summary
brainpack dashboard --json
brainpack dashboard --debug
brainpack dashboard --watch
```

## Sections

The dashboard displays:

- Project
- Knowledge
- Classification
- Plugins
- Optimization
- Profiles
- Certification
- Recommendations
- Warnings
- Validation
- Recent Runs

## Interactive Shortcuts

When attached to an interactive terminal, the dashboard supports:

- `1` Analyze
- `2` Explain
- `3` Optimize
- `4` Certify
- `5` Plugins
- `6` Validation
- `R` Refresh
- `Q` Quit

In non-interactive environments, `brainpack dashboard` renders one snapshot and exits.

## Recent Runs

Recent dashboard metadata is stored at:

```text
.brain/history/dashboard.json
```

Only metadata is stored:

- timestamp
- score
- knowledgeUnits
- tokenReduction
- certification

No source code is stored.
