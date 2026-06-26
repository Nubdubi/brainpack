# BrainPack Token Optimization

BrainPack minimizes context by selecting only Knowledge Units that match deterministic filters.

## Filtering

The optimizer filters by:

- Intent
- Capability
- Dependencies
- Duplicate hashes
- Priority

## Compression

Context Compression keeps the Knowledge Unit title and summary for selected units when estimating optimized context size.

No semantic compression, AI summary generation, or vector search is used.

## Token Estimation

Token estimation is deterministic and approximate.

The estimate is based on normalized word count and is used only for reports.

## Reduction

Reduction percentage is calculated from:

```text
(Estimated Tokens Before - Estimated Tokens After) / Estimated Tokens Before
```
