# Plugin Generator

The Plugin Generator creates a complete local plugin scaffold from a deterministic template.

## Command

```text
brainpack plugin create <name>
```

Optional template:

```text
brainpack plugin create <name> --template framework
```

## Templates

- Generic Plugin
- Language Plugin
- Framework Plugin
- Database Plugin
- Automation Plugin
- Platform Plugin

## Generated Files

- `plugin.json`
- `README.md`
- `src/`
- `tests/`
- `fixtures/`
- `.github/workflows/`
- `LICENSE`
- `CHANGELOG.md`

The generator also includes local package metadata so the plugin can be prepared for local, npm, or GitHub repository workflows.
