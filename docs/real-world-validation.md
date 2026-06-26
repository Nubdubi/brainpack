# Real-World Validation

BrainPack real-world validation measures output quality against representative public projects using local checkouts only.

The suite lives in `real-world-validation/`:

- `projects.json` defines the project catalog.
- `expected/` stores expected summary metadata.
- `reports/` stores generated reports.
- `scripts/` documents wrapper script policy.

## Run Validation

```sh
brainpack validate-projects --local-only --summary
brainpack validate-projects --project react-todomvc --json
brainpack validate-projects --markdown
```

By default, validation only uses `localPath`. If a project is not present locally, BrainPack reports:

```text
SKIPPED
Reason: Local project not found.
```

## Metrics

The suite reports:

- Detection Success Rate
- Plugin Match Rate
- Minimum Knowledge Unit Pass Rate
- Project Score Pass Rate
- Optimization Pass Rate
- Certification Pass Rate
- Skipped Count
- Failure Count

## Commands Executed

For each available project, BrainPack orchestrates existing commands:

- `brainpack detect`
- `brainpack extract`
- `brainpack classify`
- `brainpack analyze`
- `brainpack optimize`
- `brainpack certify`

The suite does not modify those commands.
