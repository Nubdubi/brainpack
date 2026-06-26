#!/usr/bin/env node
import { extractProject } from "./index.js";

function readArg(name: string, fallback?: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : fallback;
}

const projectRoot = readArg("project-root", process.cwd()) ?? process.cwd();
const json = process.argv.includes("--json");
const result = await extractProject(projectRoot, { write: true });

const detected = result.detection.detections.length;
const summary = {
  detectedTechnologies: detected,
  knowledgeUnitCount: result.knowledgeUnits.length,
  confidence: {
    detected: result.detection.detections.filter((item) => item.status === "Detected").length,
    estimated: result.detection.detections.filter((item) => item.status === "Estimated").length,
    needsReview: result.detection.detections.filter((item) => item.status === "NeedsReview").length
  },
  warnings: result.warnings.length + result.detection.warnings.length,
  outputLocation: result.outputDirectory,
  hash: result.hash
};

if (json) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  console.log("Extraction complete");
  console.log(`Detected Technologies: ${summary.detectedTechnologies}`);
  console.log(`Knowledge Unit Count: ${summary.knowledgeUnitCount}`);
  console.log(`Confidence Summary: Detected ${summary.confidence.detected}, Estimated ${summary.confidence.estimated}, NeedsReview ${summary.confidence.needsReview}`);
  console.log(`Warnings: ${summary.warnings}`);
  console.log(`Output Location: ${summary.outputLocation}`);
}
