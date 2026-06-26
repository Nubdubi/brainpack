# BrainPack Compatibility Matrix

The Compatibility Matrix describes supported relationships between BrainPack components.

## Matrix Columns

| Component | Current Version | Minimum Supported Version | Maximum Tested Version | Compatibility Status | Migration Required | Certification |
| --- | --- | --- | --- | --- | --- | --- |
| BrainPack Version | 0.1.1 | 0.1.1 | 0.1.1 | Compatible | No | Foundation |
| Reference Engine Version | 0.1.1 | 0.1.1 | 0.1.1 | Compatible | No | Reference Contract v1 |
| SDK Version | 0.1.1 | 0.1.1 | 0.1.1 | Compatible | No | Public API |
| Plugin API Version | 0.1.1 | 0.1.1 | 0.1.1 | Compatible | No | Plugin Standard |
| Plugin Runtime Version | 0.1.1 | 0.1.1 | 0.1.1 | Compatible | No | Local Runtime |
| Registry Specification Version | 0.1.1 | 0.1.1 | 0.1.1 | Compatible | No | Specification |
| Official Plugin Version | 0.1.1 | 0.1.1 | 0.1.1 | Compatible | No | Certified |
| Community Plugin Version | 0.1.1 | 0.1.1 | 0.1.1 | Compatible when certified | No when compliant | Community |

## Compatibility Relationships

| Relationship | Requirement |
| --- | --- |
| Plugin ↔ BrainPack | Plugin manifest must declare compatible BrainPack version metadata. |
| SDK ↔ BrainPack | SDK version must preserve the public API contract for compatible BrainPack versions. |
| Runtime ↔ Plugins | Plugin Runtime must execute only plugins compatible with the Plugin API and declared capabilities. |
| Registry ↔ Plugins | Registry metadata must expose plugin compatibility without executing plugin code. |
| Reference Engine ↔ Context | Reference Engine output must remain compatible with BPS/BPI provider context contracts. |

## Status Values

Compatibility Status values:

- Compatible
- Compatible when certified
- Deprecated
- Migration Required
- Incompatible
- Unknown
