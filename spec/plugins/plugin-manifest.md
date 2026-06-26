# Plugin Manifest

Every BrainPack plugin must include a manifest that declares identity, compatibility, capabilities, and lifecycle status.

The manifest file name must be `plugin.json`.

## Required Fields

| Field | Purpose |
| --- | --- |
| `id` | Stable plugin identifier. |
| `name` | Human-readable plugin name. |
| `version` | Plugin semantic version. |
| `brainpackVersion` | BrainPack version the plugin targets. |
| `description` | Short description of plugin behavior. |
| `author` | Plugin author or maintainer. |
| `license` | Plugin license identifier. |
| `homepage` | Documentation or project homepage. |
| `repository` | Source repository location. |
| `keywords` | Search and classification terms. |
| `languages` | Supported programming languages. |
| `frameworks` | Supported frameworks. |
| `platforms` | Supported runtime or project platforms. |
| `capabilities` | Declared capability profiles. |
| `dependencies` | Required local plugin dependencies. |
| `optionalDependencies` | Optional local plugin dependencies. |
| `supportedProviders` | Provider contexts the plugin supports. |
| `supportedOperatingSystems` | Operating systems supported by the plugin. |
| `minimumEngineVersion` | Minimum Reference Engine version required for compatibility. |
| `status` | Plugin lifecycle status. |

## Plugin Status

Supported `status` values:

- `Official`
- `Certified`
- `Community`
- `Experimental`
- `Deprecated`

## Versioning

Plugin `version` must use semantic versioning: `MAJOR.MINOR.PATCH`.

`brainpackVersion` and `minimumEngineVersion` must identify the minimum compatible BrainPack and Reference Engine versions.

## Compatibility

The manifest is the source of truth for plugin compatibility. A plugin must not claim support for a provider, operating system, language, framework, or BrainPack version unless it is covered by plugin tests or certification evidence.
