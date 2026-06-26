# BrainPack Docker Plugin

Official local-first BrainPack technology plugin for Docker projects.

## Detection Rules

- Detects `Dockerfile`.
- Detects `docker-compose.yml`.
- Detects `compose.yaml`.
- Detects `.dockerignore`.

## Knowledge Unit Examples

- Docker container
- Docker services
- Docker build
- Docker runtime
- Docker networking

## Supported Technologies

Dockerfile, Docker Compose, Compose Specification files, and Docker ignore rules.

## Limitations

The plugin does not build images, run containers, or inspect registries.

## Testing Guide

Run `pnpm --filter @brainpack/plugin-docker test`.
