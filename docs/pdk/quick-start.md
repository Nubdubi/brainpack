# PDK Quick Start

The BrainPack Plugin Development Kit creates local-first deterministic plugin scaffolds.

## Create a Plugin

```text
brainpack plugin create my-plugin
```

This creates:

- `plugin.json`
- `README.md`
- `src/`
- `tests/`
- `fixtures/`
- `.github/workflows/`
- `LICENSE`
- `CHANGELOG.md`

## Validate the Plugin

```text
cd my-plugin
brainpack plugin lint
brainpack plugin test
brainpack plugin doctor
```

## Package Locally

```text
brainpack plugin package
```

The package command creates `dist/brainpack-plugin/` for local, npm, or GitHub packaging workflows. It does not publish anything.

## Templates

```text
brainpack plugin create my-language-plugin --template language
brainpack plugin create my-framework-plugin --template framework
brainpack plugin create my-database-plugin --template database
brainpack plugin create my-automation-plugin --template automation
brainpack plugin create my-platform-plugin --template platform
```
