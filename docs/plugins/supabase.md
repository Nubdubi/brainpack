# BrainPack Supabase Plugin

The Supabase plugin enriches projects with local Supabase Knowledge Units.

## Detects

- `supabase_flutter`
- `@supabase/supabase-js`
- `supabase/config.toml`
- `supabase/migrations`
- `supabase/functions`

## Usage

Run `brainpack extract` in a project where the detector output matches Supabase or where the plugin is invoked directly through plugin tooling.

## Limitations

No network access, remote Supabase inspection, or AI inference is performed.
