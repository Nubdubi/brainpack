# BrainPack Project Summary

The Project Summary is the stable report produced by `brainpack explain`.

It summarizes existing Knowledge Units only.

## Fields

- Project Type
- Languages
- Frameworks
- Technologies
- Architecture
- State Management
- Routing
- Backend
- Database
- Authentication
- Testing
- CI/CD
- Containerization
- API
- Documentation
- Plugins Used
- BrainPack Version
- Compatibility Status
- Acceptance Status

## Format Support

Console:

```sh
brainpack explain
```

Markdown:

```sh
brainpack explain --markdown
```

JSON:

```sh
brainpack explain --json
```

Short summary:

```sh
brainpack explain --summary
```

## Framework Examples

Flutter summaries can include Flutter framework, Dart language, state management, routing, backend SDKs, testing, and linting when those Knowledge Units exist.

React summaries can include JavaScript or TypeScript, React framework, package manager, backend SDKs, test signals, and documentation when those Knowledge Units exist.

Next.js summaries can include JavaScript or TypeScript, Next.js framework, routes or API signals when Knowledge Units exist, and documentation.

FastAPI summaries can include Python language, FastAPI framework, backend signals, API signals, tests, and documentation when Knowledge Units exist.

Go summaries can include Go language, module metadata, testing signals, containerization, CI/CD, and API documentation when those Knowledge Units exist.

## Compatibility

Compatibility Status is a report field. It does not perform runtime compatibility negotiation.

## Acceptance

Acceptance Status is a report field. It does not run acceptance validation.
