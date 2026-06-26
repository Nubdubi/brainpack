# BrainPack Explain

`brainpack explain` creates a deterministic human-readable explanation from existing BrainPack Knowledge Units.

No AI, network access, cloud service, runtime changes, detector changes, extractor changes, SDK changes, or new analysis are used.

## Commands

```sh
brainpack explain
brainpack explain --json
brainpack explain --markdown
brainpack explain --summary
```

## Source Data

The command reads:

```text
.brain/knowledge/knowledge.json
.brain/knowledge/detection.json
```

Run `brainpack extract` first when no Knowledge Units exist.

## Output Sections

The explanation includes Project Type, Languages, Frameworks, Technologies, Architecture, State Management, Routing, Backend, Database, Authentication, Testing, CI/CD, Containerization, API, Documentation, Plugins Used, BrainPack Version, Compatibility Status, and Acceptance Status.

## Recommendations

Recommendations are deterministic and only report missing detected capabilities:

- No README detected
- No CI detected
- No tests detected
- No Docker configuration
- No API specification
- No backend detected
- No routing library detected

## Examples

Flutter:

```sh
brainpack extract
brainpack explain --summary
```

React:

```sh
brainpack extract
brainpack explain --markdown
```

Next.js:

```sh
brainpack extract
brainpack explain --json
```

FastAPI:

```sh
brainpack extract
brainpack explain
```

Go:

```sh
brainpack extract
brainpack explain --summary
```
