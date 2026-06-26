# Plugin Compatibility

Plugin compatibility is declared in `plugin.json`.

Compatibility dimensions:

- BrainPack version through `brainpackVersion`.
- Reference Engine version through `minimumEngineVersion`.
- Operating systems through `supportedOperatingSystems`.
- Providers through `supportedProviders`.
- Languages through `languages`.
- Frameworks through `frameworks`.

Plugins must support `brainpack plugin self-test`. Self-test verifies Detection, Extraction, Knowledge Units, Hash Stability, Compatibility, no internet, no AI, and deterministic output.
