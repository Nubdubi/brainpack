# BrainPack Registry Security

The Registry Specification defines security metadata only.

It does not implement cryptography, package verification, trusted publisher systems, network security, or package installation.

## Checksums

Registry packages must include a `checksum` field.

Checksums are intended to allow future verification of package content.

## Hashes

Registries should declare the hash algorithm used to generate checksums.

Recommended metadata:

- `algorithm`
- `value`
- `contentScope`

## Future signatures

Future signatures are represented by metadata only until a future RFC defines signing behavior.

## Trusted publishers

Trusted publishers are registry metadata entries that future registry implementations may verify.

## Trusted Publishers

Registries may identify trusted publishers in metadata.

Trusted publisher status must be explicit and auditable.

## Verification Workflow

Future registry implementations should verify:

1. Package ID
2. Package version
3. Checksum
4. Signature when available
5. Certification metadata
6. Compatibility metadata

No verification implementation is defined by this phase.
