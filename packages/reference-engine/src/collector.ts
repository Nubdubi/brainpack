import { promises as fs } from "node:fs";
import path from "node:path";
import type { BrainEngineInput, KnowledgeUnit } from "./types.js";
import { stableHash, titleFromPath } from "./util.js";

const COLLECTION_ROOTS = [".brain", "spec", "docs"];
const ROOT_FILES = ["README.md"];
const ALLOWED_EXTENSIONS = new Set([".md", ".json", ".ts", ".txt"]);

async function listFiles(root: string, relativeDir: string): Promise<string[]> {
  const fullDir = path.join(root, relativeDir);
  let entries;
  try {
    entries = await fs.readdir(fullDir, { withFileTypes: true });
  } catch {
    return [];
  }

  const files: string[] = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const relativePath = path.join(relativeDir, entry.name);
    if (entry.isDirectory()) {
      if (relativePath === path.join(".brain", "cache") || relativePath === path.join(".brain", "context")) {
        continue;
      }
      files.push(...(await listFiles(root, relativePath)));
      continue;
    }
    if (entry.isFile() && ALLOWED_EXTENSIONS.has(path.extname(entry.name))) {
      files.push(relativePath);
    }
  }
  return files;
}

function typeFromPath(relativePath: string): KnowledgeUnit["type"] {
  const normalized = relativePath.split(path.sep).join("/");
  if (normalized.includes("architecture")) return "architecture";
  if (normalized.includes("bpt") || normalized.includes("test")) return "testing";
  if (normalized.includes("bpi") || normalized.includes("bps")) return "dependency";
  if (normalized.includes("reference")) return "workflow";
  if (normalized.endsWith("README.md")) return "context";
  return "context";
}

export async function collectKnowledge(input: BrainEngineInput): Promise<Partial<KnowledgeUnit>[]> {
  if (input.knowledgeUnits) {
    return input.knowledgeUnits;
  }

  const projectRoot = path.resolve(input.projectRoot);
  const candidates: string[] = [];
  for (const root of COLLECTION_ROOTS) {
    candidates.push(...(await listFiles(projectRoot, root)));
  }
  for (const file of ROOT_FILES) {
    try {
      const stat = await fs.stat(path.join(projectRoot, file));
      if (stat.isFile()) {
        candidates.push(file);
      }
    } catch {
      // Missing root files are allowed.
    }
  }

  const uniqueCandidates = Array.from(new Set(candidates)).sort();
  const units: Partial<KnowledgeUnit>[] = [];
  for (const relativePath of uniqueCandidates) {
    const content = (await fs.readFile(path.join(projectRoot, relativePath), "utf8")).trim();
    if (!content) {
      continue;
    }
    const source = relativePath.split(path.sep).join("/");
    units.push({
      id: `ku_${stableHash(source).slice(0, 16)}`,
      type: typeFromPath(relativePath),
      title: titleFromPath(relativePath),
      content,
      scope: source.startsWith("spec/") ? "project" : "repository",
      source,
      version: "1",
      tags: [source.split("/")[0] ?? "project"],
      dependencies: [],
      relatedUnits: [],
      providerCompatibility: {},
      confidence: 1
    });
  }
  return units;
}
