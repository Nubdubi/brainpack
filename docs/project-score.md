# Project Score

BrainPack Analyze includes a deterministic project score from `0` to `100`.

No AI is used. The score is calculated from existing BrainPack outputs only.

## Categories

- Knowledge
- Optimization
- Documentation
- Testing
- Compatibility
- Configuration

## Rules

- Knowledge is based on extracted Knowledge Units and classification categories.
- Optimization is based on estimated token reduction.
- Documentation checks whether README knowledge is present.
- Testing checks whether testing knowledge is present.
- Compatibility checks whether context generation completed and explain reports compatibility.
- Configuration checks whether detection and classification completed.

## Total

The total score is the rounded average of category scores.

```json
{
  "Knowledge": 100,
  "Optimization": 80,
  "Documentation": 100,
  "Testing": 0,
  "Compatibility": 100,
  "Configuration": 100,
  "total": 80
}
```
