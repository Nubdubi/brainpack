import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { detectProject, type DetectionResult } from "@brainpack/detector";

type KnowledgeUnitType = "architecture" | "coding_rule" | "business_rule" | "decision" | "memory" | "workflow" | "capability" | "provider" | "dependency" | "security" | "testing" | "prompt" | "context" | "intent" | "tool" | "plugin";

export interface KnowledgeUnit {
  id: string;
  type: KnowledgeUnitType;
  title: string;
  content: string;
  summary: string;
  priority: number;
  scope: string;
  source: string;
  version: string;
  tags: string[];
  dependencies: string[];
  relatedUnits: string[];
  providerCompatibility: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  confidence: number;
  hash: string;
}

export interface ExtractionResult {
  projectRoot: string;
  detection: DetectionResult;
  knowledgeUnits: KnowledgeUnit[];
  warnings: string[];
  hash: string;
  outputDirectory?: string;
}

const FIXED_TIMESTAMP = "1970-01-01T00:00:00.000Z";
const READ_FILES = ["README.md", "package.json", "pubspec.yaml", "go.mod", "Cargo.toml", "pom.xml", "build.gradle", "requirements.txt", "pyproject.toml", "platformio.ini", "composer.json", "CMakeLists.txt", "Makefile", "Dockerfile", "docker-compose.yml"];

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const record = value as Record<string, unknown>;
  return `{${Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`).join(",")}}`;
}

function stableHash(value: unknown): string {
  return createHash("sha256").update(stableStringify(value)).digest("hex");
}

function summary(content: string): string {
  const compact = content.replace(/\s+/g, " ").trim();
  return compact.length <= 240 ? compact : `${compact.slice(0, 237)}...`;
}

function unit(input: Omit<KnowledgeUnit, "hash" | "createdAt" | "updatedAt" | "version" | "providerCompatibility" | "dependencies" | "relatedUnits">): KnowledgeUnit {
  const base = {
    ...input,
    version: "0.1.1",
    dependencies: [],
    relatedUnits: [],
    providerCompatibility: {},
    createdAt: FIXED_TIMESTAMP,
    updatedAt: FIXED_TIMESTAMP
  };
  return { ...base, hash: stableHash(base) };
}

async function exists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function listDirectoryStructure(projectRoot: string): Promise<string[]> {
  const entries = await fs.readdir(projectRoot, { withFileTypes: true }).catch(() => []);
  return entries
    .filter((entry) => !["node_modules", ".git", ".brain", "dist", "coverage"].includes(entry.name))
    .map((entry) => `${entry.isDirectory() ? "dir" : "file"}:${entry.name}`)
    .sort();
}

async function readProjectFiles(projectRoot: string): Promise<Array<{ source: string; content: string }>> {
  const files: Array<{ source: string; content: string }> = [];
  for (const file of READ_FILES.sort()) {
    const filePath = path.join(projectRoot, file);
    if (await exists(filePath)) {
      files.push({ source: file, content: (await fs.readFile(filePath, "utf8")).trim() });
    }
  }
  return files.filter((file) => file.content);
}

export async function extractProject(projectRoot: string, options: { write?: boolean } = {}): Promise<ExtractionResult> {
  const root = path.resolve(projectRoot);
  const detection = await detectProject(root);
  const warnings: string[] = [];
  const knowledgeUnits: KnowledgeUnit[] = [];

  const structure = await listDirectoryStructure(root);
  knowledgeUnits.push(unit({
    id: `ku_${stableHash(["directory-structure", structure]).slice(0, 16)}`,
    type: "context",
    title: "Directory structure",
    content: structure.length ? structure.join("\n") : "No project files detected.",
    summary: structure.length ? summary(structure.join(" ")) : "No project files detected.",
    priority: 40,
    scope: "project",
    source: "directory",
    tags: ["directory", "structure"],
    confidence: 1
  }));

  for (const item of detection.detections) {
    const content = `${item.kind}: ${item.name}\nStatus: ${item.status}\nConfidence: ${item.confidence}\nSource: ${item.source}\nReason: ${item.reason}`;
    knowledgeUnits.push(unit({
      id: `ku_${stableHash(["detection", item.kind, item.name, item.source]).slice(0, 16)}`,
      type: item.kind === "Automation" ? "tool" : item.kind === "Package Manager" || item.kind === "Build Tool" ? "dependency" : "context",
      title: `${item.kind}: ${item.name}`,
      content,
      summary: content.replace(/\n/g, " "),
      priority: item.status === "Detected" ? 80 : 50,
      scope: "project",
      source: item.source,
      tags: [item.kind.toLowerCase().replace(/\s+/g, "_"), item.name.toLowerCase().replace(/\s+/g, "-")],
      confidence: item.confidence / 100
    }));
  }

  for (const file of await readProjectFiles(root)) {
    const type: KnowledgeUnitType = file.source === "README.md" ? "context" : "dependency";
    knowledgeUnits.push(unit({
      id: `ku_${stableHash(["file", file.source]).slice(0, 16)}`,
      type,
      title: file.source,
      content: file.content,
      summary: summary(file.content),
      priority: file.source === "README.md" ? 70 : 60,
      scope: "project",
      source: file.source,
      tags: [file.source.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")],
      confidence: 1
    }));
  }

  const sortedUnits = knowledgeUnits.sort((a, b) => a.id.localeCompare(b.id));
  const result: ExtractionResult = {
    projectRoot: root,
    detection,
    knowledgeUnits: sortedUnits,
    warnings,
    hash: stableHash(sortedUnits)
  };
  if (options.write) {
    result.outputDirectory = await writeExtraction(root, result);
  }
  return result;
}

async function writeExtraction(projectRoot: string, result: ExtractionResult): Promise<string> {
  const output = path.join(projectRoot, ".brain", "knowledge");
  await fs.mkdir(output, { recursive: true });
  await fs.writeFile(path.join(output, "knowledge.json"), `${JSON.stringify(result.knowledgeUnits, null, 2)}\n`, "utf8");
  await fs.writeFile(path.join(output, "detection.json"), `${JSON.stringify(result.detection, null, 2)}\n`, "utf8");
  await fs.writeFile(path.join(output, "dependencies.md"), markdownFor(result.knowledgeUnits, "dependency"), "utf8");
  await fs.writeFile(path.join(output, "architecture.md"), markdownFor(result.knowledgeUnits, "architecture"), "utf8");
  await fs.writeFile(path.join(output, "workflow.md"), markdownFor(result.knowledgeUnits, "workflow"), "utf8");
  await fs.writeFile(path.join(output, "rules.md"), markdownFor(result.knowledgeUnits, "coding_rule"), "utf8");
  return output;
}

function markdownFor(units: KnowledgeUnit[], type: KnowledgeUnitType): string {
  const filtered = units.filter((unit) => unit.type === type);
  const lines = [`# ${type}`, ""];
  for (const item of filtered) {
    lines.push(`## ${item.title}`, "", item.summary, "");
  }
  if (filtered.length === 0) lines.push("No extracted Knowledge Units for this type.", "");
  return lines.join("\n");
}
