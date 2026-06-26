# BrainPack Profiles

BrainPack Profiles are deterministic optimization preferences for context generation.

Profiles do not contain prompts, provider API logic, network behavior, or AI logic. They define stable preferences such as priority Knowledge Unit types, preferred context sections, compression strategy, ordering, excluded Knowledge Unit types, and maximum context budget.

## API

- `listProfiles()`
- `getProfile(name)`
- `applyProfilePreferences(units, profile)`
- `formatProfile(profile)`

## Determinism

Profile output is sorted by declared ordering, priority Knowledge Unit types, Knowledge Unit priority, confidence, and id.
