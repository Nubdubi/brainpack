# BrainPack Go Plugin

Official deterministic Go plugin for BrainPack.

## Supported Technologies

go.mod, go.sum, Gin, Echo, Fiber, Chi, and standard library indicators.

## Detection Rules

The plugin reads local Go module metadata and common Go source files only.

## Knowledge Unit Examples

- Go module
- Go dependency lock
- HTTP framework
- Standard library usage

## Known Limitations

No AI inference, no network access, and no `go` command execution.

## Acceptance

Run `brainpack acceptance packages/plugin-go`.
