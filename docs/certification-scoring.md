# Certification Scoring

BrainPack certification uses deterministic scoring only.

## Score Inputs

Certification includes:

- Overall Score
- Knowledge Score
- Optimization Score
- Documentation Score
- Testing Score
- Compatibility Score
- Configuration Score
- Regression Status
- Benchmark Status
- Acceptance Status
- Release Status

The category scores come from `brainpack analyze`.

## Certification Levels

| Level | Threshold |
| --- | --- |
| Not Certified | failed required validation or score below 50 |
| Bronze | 50-64 |
| Silver | 65-79 |
| Gold | 80-89 |
| Certified | 90-94 |
| Enterprise Ready | 95-100 |

Required validation statuses are regression, benchmark, release, compatibility, and acceptance when applicable.

## Determinism

The same project state and BrainPack version must produce the same score and certification level.
