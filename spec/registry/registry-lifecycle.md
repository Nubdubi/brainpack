# BrainPack Registry Lifecycle

Registry packages must expose lifecycle status and certification metadata.

## Package Status

Supported status values:

- `Draft`
- `Experimental`
- `Community`
- `Certified`
- `Official`
- `Deprecated`
- `Archived`

## Certification Metadata

Registry packages must expose:

- `acceptanceScore`
- `badge`
- `certification`
- `validationDate`
- `compatibility`

## Certification Levels

Supported certification levels:

- `Uncertified`
- `Bronze`
- `Silver`
- `Gold`
- `Certified`

## Lifecycle Rules

Deprecated packages must remain visible with deprecation metadata.

Archived packages must remain visible for historical compatibility but should not be recommended by future registry clients.

Official packages must include acceptance metadata.
