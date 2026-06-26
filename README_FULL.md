<!-- markdownlint-disable MD013 -->

# 🧠 BrainPack

--------------------------------------------------------------

Project Understanding Layer for AI

46 Knowledge Units

↓

79% Context Reduction

↓

Certified

↓

Ready for ChatGPT • Claude • Codex • Gemini • Cursor
Deterministic Project Understanding for AI Coding Assistants
-----------------------------------------------------------------
BrainPack converts source code into deterministic Knowledge Units and generates optimized AI context for ChatGPT, Claude, Codex, Gemini, Cursor, Continue, Aider, OpenHands, and any LLM.

Reduce AI context size while preserving project understanding.

Local-first.

Deterministic.

Plugin-driven.

[![Version](https://img.shields.io/badge/version-0.1.1-blue)](./VERSION)
[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-brightgreen)](./docs/quick-start.md)
[![Tests](https://img.shields.io/badge/tests-passing-brightgreen)](./docs/v0.1-testing.md)
[![NPM](https://img.shields.io/badge/npm-planned-lightgrey)](./docs/publishing.md)
[![Downloads](https://img.shields.io/badge/downloads-not%20yet%20measured-lightgrey)](./docs/benchmarks.md)
[![GitHub Stars](https://img.shields.io/badge/stars-community-lightgrey)](https://github.com/brainpack/brainpack)
[![Release](https://img.shields.io/badge/release-v0.1.1%20RC-blue)](./docs/release-v0.1.md)

---

## What Is BrainPack?

BrainPack is a local-first project understanding layer for AI coding assistants.

It detects project technologies, extracts reusable project knowledge, classifies that knowledge into canonical categories, optimizes it for a task, and emits deterministic context that can be given to any AI coding assistant.

BrainPack does not replace AI assistants.

It gives them a stable, compact, repeatable understanding of your project.

---

## Why It Exists

Large software projects lose context quickly.

Every new AI session starts by asking the same questions:

- What framework is this?
- Where does routing live?
- Which state manager is used?
- What are the architecture rules?
- Which plugins, providers, and tools matter?
- What should the assistant remember before changing code?

Those repeated explanations waste tokens and produce inconsistent answers.

BrainPack extracts project knowledge once and reuses it everywhere.

No AI.

No cloud.

No hidden inference.

Just deterministic local project understanding.

---

## Why It Is Different

Most AI tooling focuses on prompts, agents, chat interfaces, or cloud indexing.

BrainPack focuses on the missing layer underneath them:

> A deterministic knowledge model for projects.

BrainPack represents project understanding as Knowledge Units, then compiles those units into optimized provider context.

That makes it:

- **Local-first:** project knowledge stays in the project.
- **Provider-independent:** no AI provider owns the standard.
- **Deterministic:** same input produces the same output.
- **Plugin-driven:** ecosystems can add structured knowledge without changing core.
- **Validation-oriented:** projects, plugins, and releases can be measured.
- **Assistant-ready:** output can be used with ChatGPT, Claude, Codex, Gemini, Cursor, Continue, Aider, OpenHands, or a generic LLM.

---

## Quick Demo

### Analyze

```sh
brainpack analyze
```

```text
════════════════════════════════════════════════════════════════════════════════
🧠 BrainPack
Version: 0.1.1
Project: /workspace/app
Command: analyze
════════════════════════════════════════════════════════════════════════════════
🧠 BrainPack
Framework: React
Language: JavaScript
Backend: None detected
Database: None detected
Plugins: react, git
────────────────────────────────────────────────────────────────────────────────
📦 Knowledge
Knowledge Units: 18
Confidence: Detected 18, NotDetected 4
Categories: 8
Score: 83/100 █████████████████░░░ Excellent
────────────────────────────────────────────────────────────────────────────────
⚡ Optimization
Before Tokens: 4200
After Tokens: 1780
Reduction %: 58
Profile: default
Intent: general
────────────────────────────────────────────────────────────────────────────────
✅ Status
Ready for AI
```

### Dashboard

```sh
brainpack dashboard
```

```text
════════════════════════════════════════════════════════════════════════════════
🧠 BrainPack
Version: 0.1.1
Project: /workspace/app
Command: dashboard
════════════════════════════════════════════════════════════════════════════════
📁 Project
Type: React
Frameworks: React
Languages: JavaScript
Backend: None detected
Database: None detected
────────────────────────────────────────────────────────────────────────────────
📦 Knowledge
Knowledge Units: 18
Score: 83/100 █████████████████░░░ Excellent
────────────────────────────────────────────────────────────────────────────────
Classification
Categories: 8
Detected: 18
NotDetected: 4
────────────────────────────────────────────────────────────────────────────────
⚡ Optimization
Before Tokens: 4200
After Tokens: 1780
Reduction: 58%
Profile: default
Intent: general
────────────────────────────────────────────────────────────────────────────────
Certification
Overall Score: 83/100
Certification: Gold
────────────────────────────────────────────────────────────────────────────────
Interactive
1 Analyze | 2 Explain | 3 Optimize | 4 Certify | 5 Plugins | 6 Validation | R Refresh | Q Quit
```

### Certify

```sh
brainpack certify
```

```text
════════════════════════════════════════════════════════════════════════════════
🧠 BrainPack
Version: 0.1.1
Project: /workspace/app
Command: certify
════════════════════════════════════════════════════════════════════════════════
BrainPack Certification
Overall Score: 83/100
Overall Certification: Gold
────────────────────────────────────────────────────────────────────────────────
Validation
Regression Status: PASS
Benchmark Status: PASS
Acceptance Status: NOT_APPLICABLE
Release Status: PASS
Compatibility Status: PASS
```

---

## Why BrainPack?

AI coding assistants are powerful, but they are limited by the quality and size of the context you give them.

As projects grow, teams repeatedly paste architecture notes, coding rules, file descriptions, dependency explanations, and workflow details into chat windows.

That creates five problems:

| Problem | Result |
| --- | --- |
| Repeated explanations | Wasted tokens |
| Manual context assembly | Missing project knowledge |
| Provider-specific prompts | Lock-in |
| Long chat histories | Drift and inconsistency |
| Hidden inference | Unreliable understanding |

BrainPack solves this by extracting project knowledge into deterministic Knowledge Units.

Those units can be classified, optimized, validated, certified, and reused across AI assistants.

BrainPack is intentionally not an AI system.

It is the deterministic layer that prepares better context before AI is involved.

---

## Features

| Feature | BrainPack |
| --- | --- |
| Local First | Yes |
| Deterministic | Yes |
| Cloud Required | No |
| AI Required | No |
| Plugin Runtime | Yes |
| Dashboard | Yes |
| Certification | Yes |
| Optimization | Yes |
| SDK | Yes |
| Profiles | Yes |
| Real World Validation | Yes |

---

## How It Works

```text
Source Code
    ↓
Detector
    ↓
Extractor
    ↓
Knowledge Units
    ↓
Classification
    ↓
Optimizer
    ↓
Context
    ↓
AI Assistant
```

### Source Code

Your local project remains the source of truth.

BrainPack reads local files only.

### Detector

The detector identifies technologies from deterministic project signals such as `package.json`, `pubspec.yaml`, `go.mod`, `pyproject.toml`, Docker files, workflow files, and other known configuration files.

### Extractor

The extractor converts project metadata, documentation, configuration, build files, dependency files, and plugin output into Knowledge Units.

### Knowledge Units

A Knowledge Unit is BrainPack's smallest reusable unit of project understanding.

Examples include architecture rules, coding rules, decisions, workflows, dependencies, provider rules, security rules, testing rules, prompt rules, and context notes.

### Classification

The classifier assigns each existing Knowledge Unit to a canonical category such as Framework, Routing, Backend, Database, Testing, CI/CD, Containerization, Tool, Workflow, Decision, or Other.

### Optimizer

The optimizer filters, orders, deduplicates, compresses, and measures context based on intent and profile.

### Context

The context compiler produces provider-ready output that can be used with any AI coding assistant.

### AI Assistant

Your assistant receives compact, repeatable, project-aware context.

---

## Quick Start

### Install

Requirements:

- Node.js 20 or newer
- pnpm 10 or newer
- Python 3.10 or newer for the local `brainpack` wrapper

```sh
pnpm install
pnpm build
```

### Analyze A Project

```sh
brainpack analyze
```

### Open The Dashboard

```sh
brainpack dashboard
```

### Certify Project Readiness

```sh
brainpack certify
```

For a complete walkthrough, see [Quick Start](./docs/quick-start.md).

---

## CLI Overview

| Command | Description |
| --- | --- |
| `brainpack analyze` | Runs the local pipeline and renders a project report. |
| `brainpack dashboard` | Opens the terminal dashboard using existing BrainPack outputs. |
| `brainpack certify` | Aggregates validation into a deterministic certification report. |
| `brainpack detect` | Detects project technologies from local files. |
| `brainpack extract` | Generates Knowledge Units from local project knowledge. |
| `brainpack classify` | Classifies Knowledge Units into canonical categories. |
| `brainpack optimize` | Produces an optimization report for task and profile context. |
| `brainpack context` | Generates provider-ready context. |
| `brainpack plugin` | Lists, validates, and self-tests local plugins. |
| `brainpack validate-projects` | Runs local real-world validation against the project catalog. |
| `brainpack doctor` | Displays environment and configuration diagnostics. |
| `brainpack diagnose` | Verifies installed BrainPack components. |

---

## Interactive Dashboard

The dashboard is a terminal interface for reviewing project readiness without opening multiple reports.

It is presentation-only and reuses existing command outputs.

```sh
brainpack dashboard
brainpack dashboard --summary
brainpack dashboard --json
brainpack dashboard --watch
```

### Dashboard Panels

| Panel | What It Shows |
| --- | --- |
| Project | Project type, frameworks, languages, backend, and database. |
| Knowledge | Knowledge Unit count and overall project score. |
| Classification | Category count, detected items, and not-detected items. |
| Plugins | Plugins that contributed project knowledge. |
| Optimization | token estimates, reduction percentage, profile, and intent. |
| Profiles | available BrainPack optimization profiles. |
| Certification | overall score, certification level, regression, benchmark, release, and acceptance status. |
| Recommendations | deterministic missing-capability recommendations. |
| Warnings | grouped warnings from existing commands. |
| Validation | pipeline status from existing BrainPack commands. |
| Recent Runs | local metadata from previous dashboard snapshots. |

### Interactive Shortcuts

| Key | Action |
| --- | --- |
| `1` | Analyze |
| `2` | Explain |
| `3` | Optimize |
| `4` | Certify |
| `5` | Plugins |
| `6` | Validation |
| `R` | Refresh |
| `Q` | Quit |

### Recent Runs

Recent dashboard summaries are stored under:

```text
.brain/history/dashboard.json
```

Only metadata is stored:

- timestamp
- score
- knowledgeUnits
- tokenReduction
- certification

No source code is stored.

Read more:

- [Dashboard](./docs/dashboard.md)
- [Dashboard Watch Mode](./docs/dashboard-watch.md)
- [Dashboard Layout](./docs/dashboard-layout.md)

---

## Compare

`brainpack compare` is the recommended demonstration command for showing BrainPack's value.

It compares existing project knowledge, optimized AI context, and provider-ready context without rerunning detection, extraction, optimization, plugins, AI, or provider APIs.

```sh
brainpack compare
brainpack compare --before-after
brainpack compare --provider codex
```

```text
════════════════════════════════════════════════════════════════════════════════
🧠 BrainPack Compare
Version: 0.1.1
Project: /workspace/app
Command: compare
════════════════════════════════════════════════════════════════════════════════
Original Context
Knowledge Units: 18
Estimated Tokens: 4200
Estimated Size: 16384
────────────────────────────────────────────────────────────────────────────────
Optimized Context
Selected Units: 12
Estimated Tokens: 1780
Estimated Size: 7412
────────────────────────────────────────────────────────────────────────────────
Optimization
Reduction %: 58%
Compression Ratio: 2.4x
Knowledge Coverage: 67%
Original: 1.00x
Optimized: 0.42x
Estimated Saving: 58%
────────────────────────────────────────────────────────────────────────────────
Recommendation
Use Optimized Context
```

Compare intentionally displays relative values only. It never estimates provider pricing.

Read more:

- [Compare](./docs/compare.md)
- [Before And After](./docs/before-after.md)
- [Provider Comparison](./docs/provider-comparison.md)
- [Token Reduction](./docs/token-reduction.md)

---

## Plugin Ecosystem

BrainPack plugins enrich extracted Knowledge Units without changing the BrainPack core.

Plugins are local extensions.

The Brain Engine does not depend on plugins.

### Framework Plugins

| Plugin | Package | Status |
| --- | --- | --- |
| Flutter | `packages/plugin-flutter` | Official |
| React | `packages/plugin-react` | Official |
| Next.js | `packages/plugin-nextjs` | Official |

### Language Plugins

| Plugin | Package | Status |
| --- | --- | --- |
| Node.js | `packages/plugin-nodejs` | Official |
| Python | `packages/plugin-python` | Official |
| Go | `packages/plugin-go` | Official |

### Platform Plugins

| Plugin | Package | Status |
| --- | --- | --- |
| Git | `packages/plugin-git` | Official |
| GitHub Actions | `packages/plugin-github-actions` | Official |

### Infrastructure Plugins

| Plugin | Package | Status |
| --- | --- | --- |
| Docker | `packages/plugin-docker` | Official |
| OpenAPI | `packages/plugin-openapi` | Official |

### Backend Plugins

| Plugin | Package | Status |
| --- | --- | --- |
| Supabase | `packages/plugin-supabase` | Official |
| Firebase | `packages/plugin-firebase` | Official |

Plugin documentation:

- [Plugin Overview](./docs/plugins.md)
- [Plugin Standard](./spec/plugins/plugin-standard.md)
- [Plugin Certification](./docs/plugins/certification.md)
- [Plugin Development Kit](./docs/pdk/quick-start.md)

---

## Supported AI Assistants

BrainPack is provider-independent.

It generates deterministic context that can be adapted for:

- ChatGPT
- Claude
- Codex
- Gemini
- Cursor
- Continue
- Aider
- OpenHands
- Generic LLM

No provider owns the BrainPack standard.

Provider-specific context should be generated from the same compiled project knowledge.

---

## Optimization And Profiles

BrainPack can reduce context size by selecting only relevant Knowledge Units for an intent and profile.

Supported intents include:

- bug_fix
- feature
- refactor
- architecture
- testing
- documentation
- security
- performance
- deployment
- general

Official profiles include:

- Balanced
- Codex
- Claude
- GPT
- Gemini
- Cursor
- Windsurf
- Aider
- Continue
- OpenHands

Read more:

- [Optimizer](./docs/optimizer.md)
- [Token Optimization](./docs/token-optimization.md)
- [Profiles](./docs/profiles.md)
- [Profile Comparison](./docs/profile-comparison.md)

---

## Certification And Validation

BrainPack includes deterministic validation layers for projects, plugins, and releases.

### Regression

```sh
brainpack regression
```

Compares BrainPack Lab output against golden local fixtures.

### Benchmark

```sh
brainpack benchmark
```

Measures Knowledge Units, context size, estimated tokens, detection confidence, extraction time, and acceptance score where available.

### Certification

```sh
brainpack certify
```

Aggregates analysis, regression, benchmark, compatibility, release validation, and acceptance status into one project certification report.

### Real-World Validation

```sh
brainpack validate-projects --local-only --summary
```

Runs the local real-world validation catalog.

Missing public-project checkouts are skipped instead of cloned.

Read more:

- [Certification](./docs/certification.md)
- [Certification Scoring](./docs/certification-scoring.md)
- [BrainPack Lab](./docs/lab.md)
- [Regression](./docs/regression.md)
- [Real-World Validation](./docs/real-world-validation.md)
- [Public Project Testing](./docs/public-project-testing.md)

---

## Architecture

BrainPack Foundation is complete.

The stable foundation is split into versioned documents and contracts:

| Area | Document |
| --- | --- |
| BPP | [BrainPack Protocol and Process](./spec/bpp/BPP-000-index.md) |
| BPS | [BrainPack Schemas](./spec/bps/brainpack-project.schema.json) |
| BPI | [BrainPack Interfaces](./spec/bpi/project.ts) |
| BPT | [BrainPack Tests](./spec/bpt/README.md) |
| BPA | [Architecture Overview](./spec/architecture/BPA-001-architecture-overview.md) |
| Reference Engine | [Reference Contract v1](./spec/reference/reference-engine.md) |

Core flow:

```text
Project
    ↓
Brain
    ↓
Knowledge Units
    ↓
Knowledge Graph
    ↓
Efficiency Pipeline
    ↓
Context Compiler
    ↓
Provider Adapter
    ↓
AI Provider
```

Read more:

- [Architecture](./docs/architecture.md)
- [Reference Engine](./docs/reference-engine.md)
- [Compatibility](./docs/compatibility.md)
- [Migration Guide](./docs/migration-guide.md)

---

## SDK

BrainPack includes a public SDK for editor integrations, automation, and headless workflows.

The SDK exposes stable public entry points:

- `detect()`
- `extract()`
- `context()`
- `acceptance()`
- `validate()`
- `release()`
- `plugin()`
- `version()`

Read more:

- [SDK Quick Start](./docs/sdk/quick-start.md)
- [SDK API](./docs/sdk/api.md)
- [SDK Events](./docs/sdk/events.md)
- [SDK Progress](./docs/sdk/progress.md)
- [SDK Examples](./docs/sdk/examples.md)

---

## Starter Brains And Registry

Official Starter Brains live in [brainpacks/](./brainpacks/).

```sh
brainpack init react
brainpack registry
brainpack search react
brainpack list
```

Starter Brains are local templates.

They are not a marketplace and do not require downloads.

Read more:

- [Official Registry](./brainpacks/official/README.md)
- [Registry Documentation](./docs/registry.md)
- [Registry Specification](./spec/registry/registry-overview.md)
- [Publishing Registry](./docs/publishing-registry.md)

---

## Examples

BrainPack includes local examples for common ecosystems:

- [Next.js Basic](./examples/nextjs-basic/README.md)
- [React Basic](./examples/react-basic/README.md)
- [Vue Basic](./examples/vue-basic/README.md)
- [Flutter Basic](./examples/flutter-basic/README.md)
- [Node Basic](./examples/node-basic/README.md)
- [FastAPI Basic](./examples/fastapi-basic/README.md)
- [Go Basic](./examples/go-basic/README.md)
- [Playwright Basic](./examples/playwright-basic/README.md)
- [Supabase Basic](./examples/supabase-basic/README.md)

---

## Documentation Index

### Getting Started

- [Quick Start](./docs/quick-start.md)
- [v0.1 Testing](./docs/v0.1-testing.md)
- [Examples](./examples)

### Architecture Documentation

- [Architecture](./docs/architecture.md)
- [Reference Engine](./docs/reference-engine.md)
- [BPA Architecture Overview](./spec/architecture/BPA-001-architecture-overview.md)
- [Terminology](./spec/terminology.md)

### Plugins

- [Plugins](./docs/plugins.md)
- [Plugin Overview](./docs/plugins/overview.md)
- [Plugin Capabilities](./docs/plugins/capabilities.md)
- [Plugin Manifest](./docs/plugins/manifest.md)
- [Plugin Lifecycle](./docs/plugins/lifecycle.md)
- [Plugin Compatibility](./docs/plugins/compatibility.md)
- [Flutter Plugin](./docs/plugins/flutter.md)
- [React Plugin](./docs/plugins/react.md)
- [Next.js Plugin](./docs/plugins/nextjs.md)
- [Node.js Plugin](./docs/plugins/nodejs.md)
- [Python Plugin](./docs/plugins/python.md)
- [Go Plugin](./docs/plugins/go.md)
- [Docker Plugin](./docs/plugins/docker.md)
- [Firebase Plugin](./docs/plugins/firebase.md)
- [Git Plugin](./docs/plugins/git.md)
- [GitHub Actions Plugin](./docs/plugins/github-actions.md)
- [OpenAPI Plugin](./docs/plugins/openapi.md)
- [Supabase Plugin](./docs/plugins/supabase.md)

### SDK Documentation

- [SDK Quick Start](./docs/sdk/quick-start.md)
- [SDK API](./docs/sdk/api.md)
- [SDK Events](./docs/sdk/events.md)
- [SDK Progress](./docs/sdk/progress.md)
- [SDK Examples](./docs/sdk/examples.md)

### CLI

- [CLI Output](./docs/cli-output.md)
- [CLI Design System](./docs/cli-design-system.md)
- [CLI Components](./docs/cli-components.md)
- [Output Guidelines](./docs/output-guidelines.md)
- [Compare](./docs/compare.md)
- [Before And After](./docs/before-after.md)
- [Provider Comparison](./docs/provider-comparison.md)
- [Token Reduction](./docs/token-reduction.md)

### Validation

- [BrainPack Lab](./docs/lab.md)
- [Benchmarks](./docs/benchmarks.md)
- [Regression](./docs/regression.md)
- [Real-World Validation](./docs/real-world-validation.md)
- [Public Project Testing](./docs/public-project-testing.md)

### Certification Documentation

- [Certification](./docs/certification.md)
- [Certification Scoring](./docs/certification-scoring.md)
- [Certification Badges](./docs/certification-badges.md)

### Dashboard Documentation

- [Dashboard](./docs/dashboard.md)
- [Dashboard Watch](./docs/dashboard-watch.md)
- [Dashboard Layout](./docs/dashboard-layout.md)

### RFC

- [RFC Overview](./docs/rfc.md)
- [Contributing RFCs](./docs/contributing-rfc.md)
- [Governance](./docs/governance.md)
- [RFC Process](./spec/rfc/RFC-000-process.md)

### Registry

- [Registry](./docs/registry.md)
- [Publishing Registry](./docs/publishing-registry.md)
- [Registry Specification](./spec/registry/registry-overview.md)

### Compatibility

- [Compatibility](./docs/compatibility.md)
- [Migration Guide](./docs/migration-guide.md)
- [Compatibility Matrix](./spec/compatibility/compatibility-matrix.md)

---

## Roadmap

### Completed

- BrainPack Foundation
- BPP, BPS, BPI, BPT, BPA
- Reference Contract v1
- Reference Brain Engine
- Detector
- Extractor
- Plugin API
- Plugin Standard
- PDK
- Acceptance Suite
- SDK
- RFC and Governance
- Official Starter Brains
- Official Registry
- Plugin Runtime
- Official Flutter Plugin
- Official Technology Plugins
- Tier 1 Framework and Language Plugins
- CLI Design System
- Real-World Validation Suite
- Interactive Dashboard

### In Progress

- GitHub public release preparation
- npm publication preparation
- documentation polishing
- release hygiene

### Planned

- broader public project validation
- additional official plugins
- expanded examples
- release automation hardening

---

## Contributing

Contributions should preserve BrainPack's core principles:

- deterministic output
- local-first operation
- provider independence
- no hidden AI inference
- stable contracts
- backward compatibility

Start here:

- [Contributing](./CONTRIBUTING.md)
- [Governance](./docs/governance.md)
- [RFC Process](./docs/rfc.md)
- [Repository Guidelines](./docs/repository-guidelines.md)

---

## Community

Use GitHub to participate:

- GitHub Discussions: design questions, proposals, and roadmap discussion
- Issues: bugs, release blockers, and documentation gaps
- RFCs: specification and compatibility changes
- Plugins: ecosystem support and certification work

Community features are documented through governance and RFCs.

BrainPack does not require cloud services or marketplace infrastructure.

---

## License

BrainPack is released under the [MIT License](./LICENSE).

---

BrainPack is not another AI tool.

It is the project understanding layer for every AI coding assistant.
