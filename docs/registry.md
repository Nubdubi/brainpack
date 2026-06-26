# BrainPack Official Brain Registry

The Official Brain Registry is the local index of BrainPack Starter Brains maintained by the BrainPack project.

Registry file:

```text
brainpacks/official/registry.json
```

## Official Registry

The Official Registry is bundled with the repository and works offline. It lists official Starter Brains by id, name, category, version, provider compatibility, platform support, language support, and documentation path.

## Official Brains

Official Brains are Starter Brain entries maintained by BrainPack. Some official entries have full local Starter Brain folders under `brainpacks/<id>/`; others are registry metadata entries that document the supported category and can receive full Starter Brain files later.

## Future Community Registry

A future Community Registry may allow separately maintained Brain entries. That is not part of this phase and is not implemented here.

## Difference From Marketplace

The Official Brain Registry is not a Marketplace.

- It does not download packages.
- It does not publish user submissions.
- It does not connect to Cloud services.
- It does not install remote content.
- It only reads local registry metadata.

## Registry Specification

BrainPack also defines a future-compatible Registry Specification under:

```text
spec/registry/
```

That specification defines how future registries may describe BrainPack-compatible packages. It is documentation and validation only.

The Registry Specification does not implement:

- Network access
- Cloud sync
- Marketplace publishing
- Remote APIs
- Package installation
- Cryptographic signing

## Future Registry Packages

Future registry package entries must define:

- Package ID
- Name
- Version
- Author
- License
- Homepage
- Repository
- Compatibility
- Capabilities
- Dependencies
- Checksum
- Signature, reserved for future use
- Acceptance Score
- Certification Level

## Future Compatibility

Future registries must expose compatibility metadata for:

- BrainPack Version
- Plugin API Version
- SDK Version
- Reference Engine Version
- Minimum Version
- Maximum Version

## Search Metadata

Future registries may expose searchable metadata for language, framework, technology, capability, author, tags, certification, and status.

No search implementation is provided by this repository phase.
