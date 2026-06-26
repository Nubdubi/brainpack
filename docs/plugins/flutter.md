# BrainPack Flutter Plugin

The BrainPack Flutter Plugin creates structured Knowledge Units for Flutter projects without changing the generic extractor or Brain Engine.

## What It Detects

- Flutter framework and Dart language.
- pub package manager.
- Platform targets: Android, iOS, Web, macOS, Linux, Windows.
- `lib/main.dart` entrypoint and app structure.
- `MaterialApp`, `CupertinoApp`, `StatefulWidget`, `StatelessWidget`, and `setState`.
- State management libraries: Provider, Riverpod, Bloc, GetX, MobX, flutter_hooks.
- Routing libraries: Navigator, MaterialApp routes, GoRouter, AutoRoute, Beamer.
- Backend SDKs: Supabase, Firebase, Dio, http, GraphQL, REST indicators.
- Testing, linting, and code generation tools.

## Limitations

The plugin does not infer architecture from naming conventions. If a signal is absent, the Knowledge Unit records `NotDetected`.

## Examples

Fixtures are available in `packages/plugin-flutter/fixtures/`.

## How To Test

```text
pnpm --filter @brainpack/plugin-flutter test
brainpack acceptance packages/plugin-flutter
```

## Context Quality

The plugin gives AI providers concise Flutter-specific context for entrypoints, state, routing, backend integrations, tests, linting, and code generation.
