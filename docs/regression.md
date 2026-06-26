# BrainPack Regression

BrainPack regression compares current output against golden lab output.

## Command

```text
brainpack regression
```

## Behavior

For every project in `brainpack-lab/projects/`, regression generates current output and compares it with:

```text
brainpack-lab/expected/<project>/detect.json
brainpack-lab/expected/<project>/knowledge.json
brainpack-lab/expected/<project>/provider-context.json
brainpack-lab/expected/<project>/metrics.json
```

Any difference fails the regression command.

## Reports

Regression writes:

- `brainpack-lab/reports/regression.json`
- `brainpack-lab/reports/regression.md`

Generated runtime `.brain/` directories are ignored by lab comparisons.
