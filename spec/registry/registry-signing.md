# BrainPack Registry Signing

Registry signing is reserved for future use.

## Signature Field

Registry packages must include `signature`.

Until signing is implemented, `signature` may be `null`.

## Future Signature Metadata

Future registries may define:

- Signature algorithm
- Public key reference
- Signing timestamp
- Publisher identity
- Signature value

## Non-Goals

This specification does not implement:

- Key generation
- Signature verification
- Package signing
- Trust stores
- Remote attestation

Any signing implementation requires a future RFC.
