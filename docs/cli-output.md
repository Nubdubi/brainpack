# BrainPack CLI Output

BrainPack CLI output is deterministic and does not rely on ANSI colors for correctness.

## Golden Rule

If a piece of information already appears in another command, do not display it again unless it is required for understanding.

Each human-facing command answers one question:

| Command | Question |
| --- | --- |
| `compare` | How much does BrainPack improve AI context? |
| `analyze` | How healthy is my project? |
| `dashboard` | Can I see everything in one place? |
| `certify` | Is this project production-ready? |
| `explain` | What does this project look like? |
| `doctor` | Is BrainPack installed correctly? |
| `diagnose` | Are BrainPack components working? |

## Pretty Output

The pretty renderer uses Unicode section separators and simple labels.

```text
────────────────────────────────────
🧠 BrainPack
Version: 0.1.1
Project: /workspace/app
Command: compare
────────────────────────────────────
Before
Original Project Knowledge
────────────────────────────────────
After
Optimized AI Context
────────────────────────────────────
💡 Recommendation
Use Optimized Context
```

## JSON Output

JSON output is intended for automation.

```sh
brainpack analyze --json
```

It does not include box drawing characters, emojis, or other terminal formatting.

## Markdown Output

Markdown output is intended for GitHub issues, pull requests, and README files.

```sh
brainpack analyze --markdown
```

## Summary Output

Summary output is limited to 10 lines for CI logs.

```sh
brainpack analyze --summary
```
