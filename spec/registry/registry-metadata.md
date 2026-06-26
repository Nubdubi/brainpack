# BrainPack Registry Metadata

Registry metadata describes how packages are discovered, filtered, and evaluated.

## Searchable Metadata

Registry packages may expose:

- `languages`
- `frameworks`
- `technologies`
- `capabilities`
- `author`
- `tags`
- `certification`
- `status`

## Display Metadata

Registry packages should expose:

- `name`
- `description`
- `homepage`
- `repository`
- `license`
- `documentation`

## Certification Metadata

Registry packages must expose:

- `acceptanceScore`
- `badge`
- `certification`
- `validationDate`
- `compatibility`

## Constraints

Registry metadata must not require runtime package execution.

Registry metadata must be inspectable without internet when the registry manifest is local.
