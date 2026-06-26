#!/usr/bin/env node

import { createPlugin, doctorPlugin, lintPlugin, packagePlugin, pluginTemplates, testPlugin } from "./index.js";

function printResult(result: { ok: boolean; messages: string[]; warnings: string[]; outputPath?: string }): number {
  for (const message of result.messages) {
    console.log(message);
  }
  if (result.outputPath) {
    console.log(`Output Path: ${result.outputPath}`);
  }
  if (result.warnings.length > 0) {
    console.log(result.ok ? "Warnings:" : "Validation failed:");
    for (const warning of result.warnings) {
      console.log(`- ${warning}`);
    }
  }
  return result.ok ? 0 : 1;
}

function help(): void {
  console.log(`brainpack plugin PDK

Commands:
  create <name> [--template TEMPLATE]
  test
  package
  lint
  doctor

Templates:
  ${pluginTemplates.join(", ")}
`);
}

async function main(): Promise<number> {
  const args = process.argv.slice(2);
  const command = args[0];
  if (!command || args.includes("--help")) {
    help();
    return 0;
  }
  if (command === "create") {
    const name = args[1];
    if (!name) {
      console.error("Usage: brainpack plugin create <name>");
      return 2;
    }
    const templateIndex = args.indexOf("--template");
    const template = templateIndex >= 0 ? args[templateIndex + 1] : "generic";
    return printResult(await createPlugin(name, { template: template as typeof pluginTemplates[number] }));
  }
  if (command === "test") {
    return printResult(await testPlugin());
  }
  if (command === "package") {
    return printResult(await packagePlugin());
  }
  if (command === "lint") {
    return printResult(await lintPlugin());
  }
  if (command === "doctor") {
    return printResult(await doctorPlugin());
  }
  help();
  return 2;
}

main().then((code) => {
  process.exitCode = code;
}).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
