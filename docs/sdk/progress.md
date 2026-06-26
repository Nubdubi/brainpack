# SDK Progress

The SDK exposes progress callbacks through `onProgress`.

Supported stages:

- `Detect`
- `Extract`
- `Optimize`
- `Compile`
- `Acceptance`
- `Complete`

## Example

```ts
import { context } from "@brainpack/sdk";

await context({
  projectRoot: process.cwd(),
  provider: "generic",
  onProgress(progress) {
    console.log(progress.stage, progress.current, progress.total);
  }
});
```

Progress is deterministic and stage-based. It is intended for editors, background jobs, and automation logs.
