# Plugin Capabilities

Every plugin declares one or more capability profiles in its manifest. A capability describes what the plugin can do and the contract it must satisfy.

## Supported Capabilities

| Capability | Purpose | Input | Output | Requirements | Limitations |
| --- | --- | --- | --- | --- | --- |
| `detect` | Identify project technologies. | Local project files and detector input. | Deterministic detection results. | Must report source, reason, status, and confidence. | Must not use internet or AI. |
| `extract` | Convert local project information into Knowledge Units. | Local project files and extraction input. | Knowledge Unit array. | Must follow BPS and BPI Knowledge Unit contracts. | Must not replace the Generic Extractor. |
| `enrich` | Add deterministic metadata to existing Knowledge Units. | Existing Knowledge Units and local project files. | Updated Knowledge Units. | Must preserve Knowledge Unit identity where possible. | Must not invent undocumented behavior. |
| `validate` | Check plugin-specific project or Knowledge Unit rules. | Local files, detections, or Knowledge Units. | Validation result and warnings. | Must provide deterministic failures and warnings. | Must not block generic BrainPack validation. |
| `benchmark` | Measure deterministic local performance or size metrics. | Local project files, Knowledge Units, or plugin output. | Benchmark metrics. | Must state methodology and avoid invented numbers. | Must not require remote services. |
| `migrate` | Produce deterministic migration guidance for plugin-owned artifacts. | Plugin-owned local files. | Migration plan or migrated plugin-owned output. | Must preserve user data and report warnings. | Must not modify frozen BrainPack contracts. |
| `document` | Generate or update deterministic plugin documentation artifacts. | Plugin-owned metadata or local project files. | Documentation content. | Must identify generated files. | Must not publish remotely. |
| `analyze` | Analyze local project structure or plugin output. | Local files, detections, or Knowledge Units. | Analysis result and warnings. | Must include source and confidence where applicable. | Must not use AI inference. |

## Capability Rules

All capability output must be deterministic for identical input. Capabilities must be local-first and must not require network access.

Plugins may implement multiple capabilities, but each declared capability must be tested by plugin self-test.
