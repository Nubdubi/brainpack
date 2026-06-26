# Compare

`brainpack compare` is the official BrainPack comparison command.

It visually compares existing project knowledge, optimized context, and provider-ready context.

Compare is presentation-only. It does not run detection, extraction, optimization, plugin execution, AI calls, provider APIs, networking, or cloud services.

## Usage

```sh
brainpack compare
brainpack compare --before-after
brainpack compare --provider codex
brainpack compare --summary
brainpack compare --json
brainpack compare --markdown
brainpack compare --debug
```

## Data Sources

Compare reads existing artifacts only:

- `.brain/knowledge/knowledge.json`
- `.brain/knowledge/classified-knowledge.json`
- `.brain/knowledge/detection.json`
- `.brain/context/provider-context.json`
- `.brain/history/dashboard.json`
- profile metadata

If artifacts are missing, Compare reports deterministic fallback values and recommends generating context before comparing.

## Values

Compare reports:

- Knowledge Units
- Selected Units
- Original Tokens
- Optimized Tokens
- Reduction Percent
- Compression Ratio
- Knowledge Coverage
- Relative Cost Ratio
- Provider Compatibility
- Recommendation

No pricing is displayed.

## Recommended Demo

```sh
brainpack analyze
brainpack context
brainpack dashboard
brainpack compare
```
