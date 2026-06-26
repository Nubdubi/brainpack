# BrainPack Analyze

`brainpack analyze` runs the complete local BrainPack pipeline and prints a human-friendly report.

The command is presentation-only. It reuses existing components and does not add AI, networking, cloud behavior, or new runtime architecture.

## Pipeline

```text
Detect
Plugin Runtime
Extract
Classify
Optimize
Context
Explain
```

## Commands

```sh
brainpack analyze
brainpack analyze --summary
brainpack analyze --markdown
brainpack analyze --json
brainpack analyze --debug
brainpack analyze --profile codex
brainpack analyze --intent bug_fix
```

## Sample Terminal Output

```text
────────────────────────────────────
🧠 BrainPack
Version: 0.1.1
Project: /workspace/app
Framework: React
Language: JavaScript
Backend: None detected
Database: None detected
State Management: None detected
Routing: None detected
Plugins: None detected
────────────────────────────────────
📦 Knowledge
Knowledge Units: 7
Confidence: Detected 4, NotDetected 0
Categories: 6
Score: 100/100
────────────────────────────────────
⚡ Optimization
Before Tokens: 137
After Tokens: 77
Reduction %: 44
Profile: codex
Intent: bug_fix
────────────────────────────────────
✅ Status
Ready for AI
```

## Output Modes

- Console: deterministic pretty terminal report.
- JSON: structured data without terminal formatting.
- Markdown: GitHub-friendly report.
- Summary: maximum 10 lines for CI logs.
