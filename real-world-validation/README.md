# BrainPack Real-World Validation

This suite validates BrainPack against a local catalog of representative public projects.

Validation is local-only by default. BrainPack does not clone repositories, fetch dependencies, call AI APIs, or use cloud services during validation.

## Run

```sh
brainpack validate-projects --local-only --summary
brainpack validate-projects --project react-todomvc --json
brainpack validate-projects --markdown
```

## Catalog

Project metadata lives in `projects.json`. Each entry records the public repository URL, the local checkout path, validation commands, expected detections, expected plugins, minimum Knowledge Unit count, and minimum score.

If `localPath` does not exist, the project is marked `SKIPPED` with reason `Local project not found.`

## Reports

Generated reports are written to `reports/`:

- `validation-report.json`
- `validation-report.md`

Expected summary metadata is stored under `expected/`. Generated `.brain` artifacts are never stored as golden expectations.
