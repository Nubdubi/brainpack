# BrainPack Supabase Plugin

Official local-first BrainPack technology plugin for Supabase projects.

## Detection Rules

- Detects `supabase_flutter` in `pubspec.yaml`.
- Detects `@supabase/supabase-js` in `package.json`.
- Detects `supabase/config.toml`.
- Detects `supabase/migrations`.
- Detects `supabase/functions` for Edge Functions.

## Knowledge Unit Examples

- Supabase backend
- Supabase authentication
- Supabase storage
- Supabase realtime
- Supabase Edge Functions
- Supabase database
- Supabase migrations
- Supabase Row Level Security (RLS)

## Supported Technologies

Supabase JavaScript, Supabase Flutter, local Supabase project configuration, migrations, and Edge Functions.

## Limitations

The plugin reads local files only. It does not connect to Supabase, inspect remote projects, or infer behavior that is not represented in local files.

## Testing Guide

Run `pnpm --filter @brainpack/plugin-supabase test`.
