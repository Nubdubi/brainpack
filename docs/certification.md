# BrainPack Certification

`brainpack certify` validates a project using existing BrainPack commands and aggregates the result into a deterministic certification report.

No AI, networking, cloud service, or remote registry is used.

## Command

```sh
brainpack certify
brainpack certify --summary
brainpack certify --json
brainpack certify --markdown
brainpack certify --debug
```

## Pipeline

Certification reuses:

- Analyze
- Regression
- Benchmark
- Compatibility status from Analyze
- Release Validation
- Acceptance when the target project is a plugin

## Console Report

```text
────────────────────────────────────
BrainPack Certification
Version: 0.1.1
Project: /workspace/app
Overall Score: 97/100
Overall Certification: Enterprise Ready
────────────────────────────────────
Scores
Knowledge: 100/100
Optimization: 80/100
Documentation: 100/100
Testing: 100/100
Compatibility: 100/100
Configuration: 100/100
────────────────────────────────────
Validation
Regression Status: PASS
Benchmark Status: PASS
Acceptance Status: NOT_APPLICABLE
Release Status: PASS
Compatibility Status: PASS
```

## Output Formats

- Console: human-readable certification report.
- JSON: structured certification data and badge metadata.
- Markdown: GitHub-friendly certification report.
- Summary: compact CI output.
