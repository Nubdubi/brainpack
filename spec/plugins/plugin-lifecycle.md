# Plugin Lifecycle

BrainPack plugins move through a documented lifecycle.

```text
Draft
↓
Experimental
↓
Community
↓
Certified
↓
Official
↓
Deprecated
↓
Archived
```

## Draft

The plugin is being designed and is not ready for general use.

## Experimental

The plugin is usable for early testing but may change. Experimental plugins must still use deterministic local behavior.

## Community

The plugin is maintained outside the official BrainPack release set. Community plugins must declare compatibility and documentation.

## Certified

The plugin passed certification requirements for its declared compatibility matrix.

## Official

The plugin is maintained as part of the official BrainPack ecosystem. This standard defines the status only and does not implement official plugins.

## Deprecated

The plugin remains available for compatibility but should not be used for new projects.

## Archived

The plugin is no longer maintained. Archived plugins must not claim active compatibility.

## Manifest Status Values

The plugin manifest supports:

- `Official`
- `Certified`
- `Community`
- `Experimental`
- `Deprecated`

`Draft` and `Archived` are lifecycle states used by maintainers before publication or after retirement. Published plugin manifests must use one of the supported manifest status values.
