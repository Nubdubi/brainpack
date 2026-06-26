# BrainPack Compatibility

BrainPack compatibility is documented by the official Compatibility Specification:

```text
spec/compatibility/
```

## Maintainer Verification

This section explains how maintainers verify compatibility.

Maintainers verify compatibility by checking:

- BrainPack Version
- Reference Engine Version
- SDK Version
- Plugin API Version
- Plugin Runtime Version
- Registry Specification Version
- Official Plugin Version
- Community Plugin Version

## Compatibility Report

A compatibility report must include:

- Component
- Current Version
- Minimum Supported Version
- Maximum Tested Version
- Compatibility Status
- Migration Required
- Certification

## Plugin Authors

This section explains how plugin authors support multiple BrainPack versions.

Plugin authors should declare the BrainPack versions they support in plugin metadata.

Authors supporting multiple BrainPack versions should:

1. Keep Plugin API usage compatible with the minimum supported BrainPack version.
2. Avoid relying on undeclared runtime behavior.
3. Run acceptance validation against every supported version when possible.
4. Document any version-specific limitations.

## No Runtime Changes

Compatibility documentation does not add runtime negotiation, registry implementation, networking, or cloud behavior.
