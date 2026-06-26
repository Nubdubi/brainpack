# SDK Events

The SDK emits deterministic event names through `onEvent`.

Supported events:

- `detect:start`
- `detect:finish`
- `extract:start`
- `extract:finish`
- `context:start`
- `context:finish`
- `acceptance:start`
- `acceptance:finish`

## Example

```ts
import { detect } from "@brainpack/sdk";

await detect({
  projectRoot: process.cwd(),
  onEvent(event) {
    console.log(event.name);
  }
});
```

Events are emitted in a stable order for each SDK operation.
