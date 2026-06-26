# BrainPack GitHub Actions Plugin

Official local-first BrainPack technology plugin for GitHub Actions workflows.

## Detection Rules

- Detects `.github/workflows`.
- Detects workflow triggers.
- Detects build steps.
- Detects test steps.
- Detects release steps.
- Detects deploy steps.

## Knowledge Unit Examples

- GitHub Actions CI
- GitHub Actions CD
- GitHub Actions build
- GitHub Actions test
- GitHub Actions release
- GitHub Actions deploy

## Supported Technologies

Local GitHub Actions workflow files.

## Limitations

The plugin reads workflow files only. It does not call GitHub APIs or inspect run history.

## Testing Guide

Run `pnpm --filter @brainpack/plugin-github-actions test`.
