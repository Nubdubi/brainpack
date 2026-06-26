# Profile Comparison

| Profile | Best For | Compression | Ordering | Budget |
| --- | --- | --- | --- | --- |
| default | Stable default usage | balanced | priority | 12000 estimated tokens |
| balanced | General project understanding | balanced | priority | 12000 estimated tokens |
| codex | Coding-agent implementation work | compact | dependency | 10000 estimated tokens |
| claude | Review and architecture analysis | balanced | section | 14000 estimated tokens |
| gpt | General assistant workflows | balanced | priority | 12000 estimated tokens |
| gemini | Broad project context | expanded | section | 16000 estimated tokens |
| cursor | Editor-assisted coding | compact | priority | 9000 estimated tokens |
| windsurf | Agentic editor workflows | compact | workflow | 9000 estimated tokens |
| aider | Patch-focused code edits | compact | dependency | 8000 estimated tokens |
| continue | IDE workflow assistance | balanced | priority | 10000 estimated tokens |
| openhands | Autonomous local workflows | balanced | workflow | 11000 estimated tokens |

## Optimization Differences

- Compact profiles prefer smaller selected Knowledge Unit sets and summary-oriented context.
- Balanced profiles preserve more architecture, rule, workflow, and dependency context.
- Expanded profiles allow larger budgets for broader project understanding.
- Dependency ordering moves dependency-linked Knowledge Units earlier.
- Workflow ordering moves workflow Knowledge Units earlier.
- Section ordering follows the profile's preferred context sections.

## Measuring Savings

Run:

```sh
brainpack optimize --profile claude --report
```

The result is deterministic for the same Knowledge Units, intent, and profile.
