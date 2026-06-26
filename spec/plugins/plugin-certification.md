# Plugin Certification

Plugin certification verifies that a plugin follows the Plugin API and behaves deterministically in supported environments.

## Certified Plugin Requirements

Every certified plugin must:

- Follow Plugin API.
- Generate deterministic output.
- Pass self-test.
- Pass compatibility tests.
- Provide documentation.
- Declare supported BrainPack version.
- Use semantic versioning.
- Work without internet.
- Work without AI.

## Certification Evidence

Certification evidence must include:

- Manifest validation result.
- Capability validation result.
- Self-test result.
- Compatibility test result.
- Documentation review result.
- Supported BrainPack version.
- Supported Reference Engine version.

## Certification Scope

Certification applies only to the versions, operating systems, providers, languages, frameworks, and capabilities declared in the plugin manifest.

## Failure Conditions

A plugin must not be certified if it:

- Produces non-deterministic output for identical input.
- Requires internet access.
- Requires AI integration.
- Fails manifest validation.
- Fails capability validation.
- Fails compatibility tests.
- Omits required documentation.
- Claims unsupported BrainPack or Reference Engine compatibility.
