# Output Guidelines

BrainPack command output must remain deterministic and readable.

## Golden Rule

If a piece of information already appears in another command, do not display it again unless it is required for understanding.

- `compare` shows context improvement, not project health.
- `analyze` shows project health, not token reduction.
- `dashboard` shows a compact overview, not full reports.
- `certify` shows readiness gates, not health recommendations.
- `explain` provides onboarding narrative, not scores.
- `doctor` checks installation and environment, not projects.
- `diagnose` checks BrainPack components, not project state.

## Rendering Rules

- Use the unified header and footer for human-readable terminal output.
- Use shared section rendering.
- Use canonical icons only.
- Do not depend on ANSI colors.
- Do not animate progress.
- Keep JSON output machine-readable and unformatted by the terminal renderer.
- Keep Markdown output suitable for GitHub.
- Keep debug output raw and stable for diagnostics.

## Canonical Icons

```text
🧠 BrainPack
📁 Project
📦 Knowledge
⚡ Optimization
🤖 AI
🧩 Plugins
📊 Score
💡 Recommendations
⚠ Warning
✅ Success
❌ Error
ℹ Information
```

## Spacing

- Separate major sections with a single rule line.
- Use concise key-value rows.
- Prefer bullets for repeated items.
- Avoid decorative color-only indicators.

## Example

```text
════════════════════════════════════════════════════════════════════════════════
🧠 BrainPack
Version: 0.1.1
Project: /workspace/app
Command: doctor
════════════════════════════════════════════════════════════════════════════════
────────────────────────────────────────────────────────────────────────────────
Environment
Executable Path: /workspace/brainpack/brainpack
CLI Version: 0.1.1
Operating System: Darwin
Node Version: v24.13.0
Python Version: 3.13.0
────────────────────────────────────────────────────────────────────────────────
Summary
Configuration Status: PASS [PASS]
────────────────────────────────────────────────────────────────────────────────
Status
Overall Health: PASS [PASS]
────────────────────────────────────────────────────────────────────────────────
BrainPack v0.1.1
https://github.com/brainpack/brainpack
```
