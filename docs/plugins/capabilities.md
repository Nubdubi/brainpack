# Plugin Capabilities

Plugins declare capability profiles in `plugin.json`.

Supported capabilities:

- `detect`
- `extract`
- `enrich`
- `validate`
- `benchmark`
- `migrate`
- `document`
- `analyze`

Each capability defines Purpose, Input, Output, Requirements, and Limitations in `spec/plugins/plugin-capabilities.md`.

All capability output must be deterministic for identical input and must work without internet or AI.
