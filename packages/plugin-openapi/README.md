# BrainPack OpenAPI Plugin

Official local-first BrainPack technology plugin for OpenAPI projects.

## Detection Rules

- Detects `openapi.yaml`.
- Detects `openapi.yml`.
- Detects `swagger.yaml`.
- Detects `swagger.json`.

## Knowledge Unit Examples

- OpenAPI REST API
- OpenAPI endpoints
- OpenAPI authentication
- OpenAPI schemas
- OpenAPI version

## Supported Technologies

OpenAPI and Swagger documents stored as local YAML or JSON files.

## Limitations

The plugin performs deterministic text detection only. It does not validate OpenAPI semantics or call remote endpoints.

## Testing Guide

Run `pnpm --filter @brainpack/plugin-openapi test`.
