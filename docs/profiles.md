# BrainPack Profiles

BrainPack Profiles are deterministic context preference profiles for AI coding assistants.

Profiles are provider-independent. They do not contain prompts, AI logic, provider API calls, networking, cloud behavior, or model-specific instructions. A profile only defines optimization preferences for existing Knowledge Units.

## Commands

```sh
brainpack profiles
brainpack profile show codex
brainpack context --profile codex
brainpack optimize --profile claude
```

## Official Profiles

- `default`: stable default profile using balanced preferences.
- `balanced`: broad project understanding with moderate compression.
- `codex`: implementation rules, architecture, testing, workflows, dependencies, and tools.
- `claude`: architecture, decisions, context, business rules, and security.
- `gpt`: general assistant profile for architecture, rules, workflows, capabilities, and dependencies.
- `gemini`: broad-context profile for architecture, dependencies, workflows, and project context.
- `cursor`: editor-assistant profile for coding rules, dependencies, tools, and tests.
- `windsurf`: agentic-editor profile for workflows, capabilities, rules, and dependencies.
- `aider`: patch-focused profile for coding rules, tests, dependencies, and concise architecture.
- `continue`: IDE workflow profile for rules, tools, workflows, architecture, and context.
- `openhands`: autonomous-workflow profile for workflows, dependencies, tools, testing, and deployment.

## Profile Fields

Each profile defines:

- Priority Knowledge Types
- Preferred Context Sections
- Optimization Weights
- Compression Strategy
- Ordering
- Excluded Knowledge Types
- Maximum Context Budget

## Expected Token Savings

Token savings depend on existing Knowledge Units and selected intent. BrainPack does not invent savings. Use:

```sh
brainpack optimize --profile codex --report
```

The report prints estimated tokens before, estimated tokens after, and reduction percentage.
