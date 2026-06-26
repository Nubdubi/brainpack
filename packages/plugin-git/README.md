# BrainPack Git Plugin

Official local-first BrainPack technology plugin for Git repositories.

## Detection Rules

- Detects `.git`.
- Detects `.gitignore`.
- Detects branch metadata from `.git/HEAD`.
- Detects remotes from `.git/config`.
- Detects tags from `.git/refs/tags`.
- Detects commit metadata from local refs.

## Knowledge Unit Examples

- Git repository
- Git branch strategy
- Git version control
- Git ignore rules

## Supported Technologies

Local Git metadata and ignore rules.

## Limitations

The plugin never accesses network remotes. It reads local Git metadata only.

## Testing Guide

Run `pnpm --filter @brainpack/plugin-git test`.
