# Plugin Compatibility

Plugin compatibility is declared in the plugin manifest and verified by validation and self-test.

## Compatibility Matrix

| Dimension | Manifest Field | Requirement |
| --- | --- | --- |
| BrainPack version | `brainpackVersion` | Must identify the BrainPack version the plugin targets. |
| Reference Engine version | `minimumEngineVersion` | Must identify the minimum compatible Reference Engine version. |
| Operating Systems | `supportedOperatingSystems` | Must list supported operating systems. |
| Providers | `supportedProviders` | Must list supported provider contexts. |
| Languages | `languages` | Must list supported programming languages. |
| Frameworks | `frameworks` | Must list supported frameworks. |

## Self-Test Contract

Every plugin must support:

```text
brainpack plugin self-test
```

Self-test must verify:

- Detection.
- Extraction.
- Knowledge Units.
- Hash Stability.
- Compatibility.
- No internet.
- No AI.
- Deterministic output.

## Compatibility Rules

Plugins must not widen compatibility claims without tests. Unsupported providers, operating systems, languages, or frameworks must produce deterministic warnings rather than crashes.

## Future Extension Points

The following are documented only and are not implemented by this standard:

- Plugin Registry
- Plugin Marketplace
- Plugin Download
- Plugin Signing
- Remote Distribution
