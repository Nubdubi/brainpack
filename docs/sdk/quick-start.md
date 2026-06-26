# SDK Quick Start

The BrainPack SDK provides a stable public API for applications, editors, and automation tools.

## Install

```text
pnpm add @brainpack/sdk
```

## Detect a Project

```ts
import { detect } from "@brainpack/sdk";

const result = await detect({ projectRoot: process.cwd() });
console.log(result.detections);
```

## Generate Context

```ts
import { context } from "@brainpack/sdk";

const result = await context({
  projectRoot: process.cwd(),
  provider: "generic",
  task: "Review this project"
});

console.log(result.providerContext);
```

## Run Acceptance

```ts
import { acceptance } from "@brainpack/sdk";

const report = await acceptance({ target: "path/to/plugin" });
console.log(report.overall, report.badge);
```

The SDK is headless and does not require users to invoke the CLI.
