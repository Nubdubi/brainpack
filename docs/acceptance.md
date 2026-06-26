# BrainPack Acceptance Suite

The BrainPack Acceptance Suite is the official deterministic validation used to evaluate plugins.

It does not add Marketplace, Cloud, remote registry, AI integration, or official plugin implementation behavior.

## CLI

```text
brainpack acceptance
brainpack acceptance react
brainpack acceptance path/to/plugin
```

With no argument, the suite evaluates the current directory. With a name, it first checks `.brain/plugins/<name>`. With a path, it evaluates that local plugin path.

## Acceptance Tests

The suite evaluates:

- Detection.
- Extraction.
- Knowledge Units.
- Determinism.
- Compatibility.
- Documentation.
- Performance.
- Hash Stability.
- Manifest.
- Capabilities.

## Score

Scores are deterministic integers from 0 to 100.

Example:

```text
Detection: 100
Extraction: 98
Knowledge Units: 95
Determinism: 100
Overall: 98/100
```

## Badges

Badge thresholds:

- Bronze: below 70.
- Silver: 70 to 84.
- Gold: 85 to 94.
- Certified: 95 to 100.

## Output

The suite writes:

- Acceptance Report.
- Badge.
- Certification status.
- Recommendations.

Generated files are written under:

```text
.brainpack/acceptance/
```

## Certification

A plugin is marked `Certified` only when the deterministic overall score reaches the Certified badge threshold.

Certification is based on local plugin artifacts only. It does not publish, register, sign, download, or distribute plugins.
