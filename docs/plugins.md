# BrainPack Plugins

Plugins are optional local extensions.

The Brain Engine never depends on plugins. The Generic Extractor cannot be replaced by plugins.

## Plugin Standard

The official Plugin Standard is documented in:

- `spec/plugins/plugin-standard.md`
- `spec/plugins/plugin-manifest.md`
- `spec/plugins/plugin-capabilities.md`
- `spec/plugins/plugin-certification.md`
- `spec/plugins/plugin-lifecycle.md`
- `spec/plugins/plugin-compatibility.md`

Developer documentation is available in `docs/plugins/`.

## Plugin Capabilities

A plugin may declare one or more supported capabilities:

- `detect`
- `extract`
- `enrich`
- `validate`
- `benchmark`
- `migrate`
- `document`
- `analyze`

Plugins may:

- Read local project files
- Add Knowledge Units
- Return deterministic warnings
- Validate plugin-owned output

Plugins must not:

- Replace the Generic Extractor
- Change Brain Engine behavior
- Use AI integrations
- Use Cloud services
- Use Marketplace or remote registry behavior

## Future Extension Points

Documented only:

- Plugin Registry
- Plugin Marketplace
- Plugin Download
- Plugin Signing
- Remote Distribution

These are not implemented in this phase.
