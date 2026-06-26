# BrainPack Extraction

The Extraction layer converts local project knowledge into Knowledge Units.

Flow:

```text
Project
↓
Detector
↓
Generic Extractor
↓
Plugin Extractors (optional)
↓
Knowledge Units
↓
Brain Engine
↓
Provider Context
```

## Generic Extractor

The Generic Extractor works even when no plugins exist.

It extracts Knowledge Units from:

- Directory structure
- README
- Configuration files
- Build files
- Dependency files
- Project metadata
- Detector output

It does not use AI summaries. It does not infer undocumented behavior.

## Output

Extraction writes:

```text
.brain/knowledge/knowledge.json
.brain/knowledge/dependencies.md
.brain/knowledge/architecture.md
.brain/knowledge/workflow.md
.brain/knowledge/rules.md
.brain/knowledge/detection.json
```

`knowledge.json` is the Brain Engine input shape.

## Determinism

The same project files must produce the same detection, Knowledge Units, hashes, and output files.

