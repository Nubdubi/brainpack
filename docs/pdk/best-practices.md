# PDK Best Practices

BrainPack plugins should be small, deterministic, and local-first.

## Determinism

Identical input must produce identical output. Avoid timestamps, random values, remote calls, and environment-dependent output unless they are explicitly normalized.

## Documentation

Keep `README.md`, `CHANGELOG.md`, and `plugin.json` synchronized. Declare only the capabilities and compatibility dimensions the plugin actually supports.

## Fixtures

Use small fixture projects. Include expected outputs where possible and keep fixture files stable.

## Compatibility

Do not claim support for providers, languages, frameworks, platforms, or operating systems that are not covered by tests.

## Boundaries

Do not change BrainPack contracts, the Brain Engine, Detector, Extractor, or Plugin Standard from a plugin.
