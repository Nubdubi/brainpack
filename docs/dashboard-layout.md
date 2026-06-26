# Dashboard Layout

The BrainPack dashboard follows the CLI Design System.

## Width

The layout is designed for:

- 80 columns
- 100 columns
- 120 columns

Content is plain text and Unicode-first. The dashboard does not require ANSI colors for correctness.

## Sections

Sections are rendered in this order:

1. Project
2. Knowledge
3. Classification
4. Plugins
5. Optimization
6. Profiles
7. Certification
8. Recommendations
9. Warnings
10. Validation
11. Recent Runs
12. Interactive shortcuts

## Recent Runs

Recent runs are displayed as compact metadata rows:

```text
timestamp | Score <score> | KU <knowledgeUnits> | Reduction <tokenReduction>% | <certification>
```

## Fallback

If a terminal is narrow or non-interactive, BrainPack renders a single deterministic dashboard snapshot and exits.
