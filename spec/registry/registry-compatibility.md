# BrainPack Registry Compatibility

Registry packages must declare compatibility with BrainPack components.

## Required Compatibility Fields

- `brainpackVersion`
- `pluginApiVersion`
- `sdkVersion`
- `referenceEngineVersion`
- `minimumVersion`
- `maximumVersion`

## Compatibility Labels

- BrainPack Version
- Plugin API Version
- SDK Version
- Reference Engine Version
- Minimum Version
- Maximum Version

## Compatibility Meaning

`brainpackVersion` identifies the BrainPack version used to validate the package.

`pluginApiVersion` identifies the Plugin API version expected by plugin packages.

`sdkVersion` identifies the SDK version expected by SDK integrations.

`referenceEngineVersion` identifies the Reference Engine version used for acceptance validation.

`minimumVersion` identifies the minimum compatible BrainPack version.

`maximumVersion` identifies the maximum compatible BrainPack version when known.

## Compatibility Validation

Registry validation must verify the presence and format of compatibility metadata.

Registry validation must not execute package code.
