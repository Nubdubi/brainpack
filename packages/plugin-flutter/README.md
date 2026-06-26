# BrainPack Flutter Plugin

The official Flutter plugin enriches Flutter projects with deterministic Knowledge Units.

## Detects

- Flutter and Dart project markers.
- Flutter platform targets.
- `lib/main.dart` entrypoint and structure.
- `MaterialApp`, `CupertinoApp`, `StatefulWidget`, `StatelessWidget`, and `setState`.
- Provider, Riverpod, Bloc, GetX, MobX, and flutter_hooks.
- Navigator, MaterialApp routes, GoRouter, AutoRoute, and Beamer.
- Supabase, Firebase, Dio, http, GraphQL, and REST indicators.
- Flutter testing, linting, and code generation tooling.

## Limitations

The plugin does not infer undocumented architecture. Missing libraries are marked `NotDetected`.

## Test

```text
pnpm --filter @brainpack/plugin-flutter test
brainpack acceptance packages/plugin-flutter
```
