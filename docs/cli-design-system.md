# CLI Design System

BrainPack CLI output is deterministic, minimal, professional, readable, consistent, fast, Unicode-first, and does not rely on ANSI colors for correctness.

## Golden Rule

If a piece of information already appears in another command, do not display it again unless it is required for understanding.

The design system supports distinct command purposes:

- `compare`: AI context improvement.
- `analyze`: project health.
- `dashboard`: compact overview.
- `certify`: readiness gates.
- `explain`: onboarding narrative.
- `doctor`: installation and environment.
- `diagnose`: component diagnostics.

## Unified Header

Every human-readable command starts with:

```text
════════════════════════════════════════════════════════════════════════════════
🧠 BrainPack
Version: 0.1.1
Project: /workspace/app
Command: analyze
════════════════════════════════════════════════════════════════════════════════
```

JSON, Markdown, and debug output are not affected.

## Unified Footer

Every human-readable command ends with:

```text
────────────────────────────────────────────────────────────────────────────────
BrainPack v0.1.1
https://github.com/brainpack/brainpack
```

## Sections

Commands reuse consistent section rendering:

- Project
- Knowledge
- Optimization
- Context
- Plugins
- Classification
- Certification
- Recommendations
- Warnings
- Status
- Validation

## Widths

Supported output widths are 80, 100, and 120 columns. The renderer defaults to 80 columns and keeps content readable without requiring terminal color.
