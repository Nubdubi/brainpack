# Token Reduction

BrainPack Compare reports relative token reduction from existing artifacts.

## Calculation

Original tokens are estimated from `.brain/knowledge/knowledge.json`.

Optimized tokens are estimated from `.brain/context/provider-context.json`.

Reduction is calculated as:

```text
((originalTokens - optimizedTokens) / originalTokens) * 100
```

Compression ratio is calculated as:

```text
originalTokens / optimizedTokens
```

Knowledge coverage is calculated as:

```text
selectedUnits / knowledgeUnits
```

## Pricing

BrainPack intentionally omits pricing.

Provider pricing changes over time, varies by model, and would make comparison output unstable.

Compare reports relative values only:

```text
Original: 1.00x
Optimized: 0.21x
Estimated Saving: 79%
```

## Understanding Preservation

BrainPack preserves understanding by keeping reusable Knowledge Units as the project-owned source of context.

Optimization should reduce context size while retaining selected project knowledge needed for AI coding assistants.
