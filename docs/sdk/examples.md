# SDK Examples

## Node.js

```ts
import { detect, extract, context } from "@brainpack/sdk";

const projectRoot = process.cwd();
await detect({ projectRoot });
await extract({ projectRoot, write: true });
const result = await context({ projectRoot, provider: "generic" });
console.log(result.outputPath);
```

## Next.js

```ts
import { context } from "@brainpack/sdk";

export async function POST() {
  const result = await context({
    projectRoot: process.cwd(),
    provider: "generic",
    task: "Prepare context for project review"
  });

  return Response.json({ contextId: result.providerContext.contextId });
}
```

## VS Code Extension

```ts
import { detect } from "@brainpack/sdk";

const result = await detect({
  projectRoot: workspaceFolder.uri.fsPath,
  onProgress(progress) {
    console.log(progress.stage);
  }
});
```

## Electron

```ts
import { acceptance } from "@brainpack/sdk";

const report = await acceptance({ target: selectedPluginPath });
mainWindow.webContents.send("brainpack:acceptance", report);
```

## GitHub Action

```ts
import { release } from "@brainpack/sdk";

const result = await release();
if (!result.ok) {
  throw new Error(result.output);
}
```

## CLI Wrapper

```ts
import { plugin } from "@brainpack/sdk";

const result = await plugin({ action: "doctor", cwd: process.cwd() });
process.exitCode = result.ok ? 0 : 1;
```
