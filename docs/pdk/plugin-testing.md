# Plugin Testing

The Plugin Test Kit verifies that a plugin scaffold follows the expected local deterministic contract.

## Command

```text
brainpack plugin test
```

## Checks

- Detection readiness.
- Extraction readiness.
- Knowledge Unit readiness.
- Hash stability.
- Compatibility metadata.
- Certification readiness.

The test kit is deterministic and local-only. It does not use internet access or AI.

## Doctor

```text
brainpack plugin doctor
```

Doctor runs lint and test checks together.
