#!/usr/bin/env node

import { createBrainEngine } from "./index.js";

function readArg(name: string, fallback?: string): string | undefined {
  const prefix = `--${name}=`;
  const inline = process.argv.find((arg) => arg.startsWith(prefix));
  if (inline) {
    return inline.slice(prefix.length);
  }
  const index = process.argv.indexOf(`--${name}`);
  if (index >= 0) {
    return process.argv[index + 1];
  }
  return fallback;
}

const projectRoot = readArg("project-root", process.cwd()) ?? process.cwd();
const task = readArg("task", "Generate BrainPack provider context") ?? "Generate BrainPack provider context";
const provider = readArg("provider", "generic") ?? "generic";
const maxUnitsRaw = readArg("max-units");
const maxUnits = maxUnitsRaw ? Number.parseInt(maxUnitsRaw, 10) : undefined;
const jsonOutput = process.argv.includes("--json");

const engine = createBrainEngine();
const result = await engine.run({
  projectRoot,
  task,
  provider,
  options: Number.isFinite(maxUnits) ? { maxUnits } : {}
});

const summary = {
  message: "Context generated",
  provider: result.provider,
  outputPath: result.outputPath,
  collectedUnitCount: result.collectedUnitCount,
  includedUnitCount: result.metrics.includedUnitCount,
  duplicateUnitCount: result.metrics.duplicateUnitCount,
  estimatedTokenCount: result.metrics.estimatedTokenCount,
  cacheHit: result.cacheHit,
  deltaChanged: result.delta.changed,
  warningsCount: result.warnings.length
};

if (jsonOutput) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  console.log(summary.message);
  console.log(`Provider: ${summary.provider}`);
  console.log(`Output Path: ${summary.outputPath}`);
  console.log(`Collected Unit Count: ${summary.collectedUnitCount}`);
  console.log(`Included Unit Count: ${summary.includedUnitCount}`);
  console.log(`Duplicate Unit Count: ${summary.duplicateUnitCount}`);
  console.log(`Estimated Token Count: ${summary.estimatedTokenCount}`);
  console.log(`Cache Hit: ${summary.cacheHit}`);
  console.log(`Delta Changed: ${summary.deltaChanged}`);
  console.log(`Warnings Count: ${summary.warningsCount}`);
}
