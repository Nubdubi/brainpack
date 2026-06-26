#!/usr/bin/env node
import { detectProject } from "./index.js";

function readArg(name: string, fallback?: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : fallback;
}

const projectRoot = readArg("project-root", process.cwd()) ?? process.cwd();
const debug = process.argv.includes("--debug");
const result = await detectProject(projectRoot);

if (result.detections.length === 0) {
  console.log("No supported project detected.");
}
console.log(`Detected technologies: ${result.detections.length}`);
for (const item of result.detections) {
  console.log(`- ${item.kind}: ${item.name} | ${item.status} | ${item.confidence} | ${item.source}`);
}
console.log(`Warnings: ${result.warnings.length}`);
console.log(`Hash: ${result.hash}`);

if (debug) {
  console.log("Debug:");
  console.log(`Current Working Directory: ${result.debug.currentWorkingDirectory}`);
  console.log(`Resolved Project Root: ${result.debug.resolvedProjectRoot}`);
  console.log(`Files Scanned: ${result.debug.filesScanned.length ? result.debug.filesScanned.join(", ") : "none"}`);
  console.log(`Files Ignored: ${result.debug.filesIgnored.length ? result.debug.filesIgnored.join(", ") : "none"}`);
  console.log(`Detection Rules Triggered: ${result.debug.detectionRulesTriggered.length ? result.debug.detectionRulesTriggered.join(", ") : "none"}`);
  console.log(`Detector Version: ${result.debug.detectorVersion}`);
  console.log(`Knowledge Units Generated: ${result.debug.knowledgeUnitsGenerated}`);
}
