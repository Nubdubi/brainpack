# SDK API

The SDK exposes only the stable public API.

```ts
detect()
extract()
context()
acceptance()
validate()
release()
plugin()
version()
```

## detect

Runs deterministic project detection.

## extract

Runs deterministic Knowledge Unit extraction.

## context

Runs the Reference Brain Engine and returns provider context.

## acceptance

Runs the Acceptance Suite for a local plugin target.

## validate

Runs BrainPack specification validation and returns a structured result.

## release

Runs BrainPack release validation and returns a structured result.

## plugin

Runs PDK plugin actions: create, test, package, lint, doctor, or validate.

## version

Returns the BrainPack version string.

The SDK wraps existing BrainPack functionality. It does not replace the CLI and does not expose internal implementation modules.
