import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { BrainPackExtractorPlugin, ExtractedKnowledgeUnit, ExtractorPluginInput, ExtractorPluginResult } from "@brainpack/plugin-api";

const VERSION = "0.1.1";
const FIXED_TIMESTAMP = "1970-01-01T00:00:00.000Z";
type Signal = { key: string; title: string; type: string; detected: boolean; source: string; reason: string; tags: string[]; priority?: number };

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const record = value as Record<string, unknown>;
  return `{${Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`).join(",")}}`;
}

function stableHash(value: unknown): string {
  return createHash("sha256").update(stableStringify(value)).digest("hex");
}

async function read(root: string, relativePath: string): Promise<string> {
  try {
    return await fs.readFile(path.join(root, relativePath), "utf8");
  } catch {
    return "";
  }
}

async function exists(root: string, relativePath: string): Promise<boolean> {
  try {
    await fs.access(path.join(root, relativePath));
    return true;
  } catch {
    return false;
  }
}

function tokenPresent(content: string, token: string): boolean {
  return content.toLowerCase().includes(token.toLowerCase());
}

function unit(signal: Signal): ExtractedKnowledgeUnit {
  const detection = signal.detected ? "Detected" : "NotDetected";
  const status = signal.detected ? "Detected" : "NeedsReview";
  const confidence = signal.detected ? 1 : 0;
  const content = [`Detection: ${detection}`, `Status: ${status}`, `Confidence: ${confidence}`, `Source: ${signal.source}`, `Reason: ${signal.reason}`].join("\n");
  const base = {
    id: `ku_python_${stableHash([signal.key, signal.source, detection]).slice(0, 16)}`,
    type: signal.type,
    title: signal.title,
    content,
    summary: `${signal.title}: ${detection}. ${signal.reason}`,
    priority: signal.priority ?? (signal.detected ? 80 : 20),
    scope: "project",
    source: signal.source,
    version: VERSION,
    tags: Array.from(new Set(["python", ...signal.tags])).sort(),
    dependencies: [],
    relatedUnits: [],
    providerCompatibility: {},
    createdAt: FIXED_TIMESTAMP,
    updatedAt: FIXED_TIMESTAMP,
    confidence,
  };
  return { ...base, hash: stableHash(base) };
}

export async function extractPythonKnowledge(input: ExtractorPluginInput): Promise<ExtractorPluginResult> {
  const root = path.resolve(input.projectRoot);
  const requirements = await read(root, "requirements.txt");
  const pyproject = await read(root, "pyproject.toml");
  const pipfile = await read(root, "Pipfile");
  const poetry = tokenPresent(pyproject, "[tool.poetry]") || await exists(root, "poetry.lock");
  const fastapi = tokenPresent(requirements, "fastapi") || tokenPresent(pyproject, "fastapi");
  const flask = tokenPresent(requirements, "flask") || tokenPresent(pyproject, "flask");
  const django = tokenPresent(requirements, "django") || tokenPresent(pyproject, "django");
  const venv = await exists(root, ".venv") || await exists(root, "venv");
  const signals: Signal[] = [
    { key: "python", title: "Python project", type: "context", detected: Boolean(requirements || pyproject || pipfile), source: "requirements.txt or pyproject.toml", reason: "Python project metadata file check.", tags: ["language"], priority: 95 },
    { key: "requirements", title: "Python requirements.txt", type: "dependency", detected: Boolean(requirements), source: "requirements.txt", reason: requirements ? "requirements.txt exists." : "requirements.txt not detected.", tags: ["dependency-file"] },
    { key: "pyproject", title: "Python pyproject.toml", type: "dependency", detected: Boolean(pyproject), source: "pyproject.toml", reason: pyproject ? "pyproject.toml exists." : "pyproject.toml not detected.", tags: ["dependency-file"] },
    { key: "poetry", title: "Poetry package manager", type: "dependency", detected: poetry, source: "pyproject.toml or poetry.lock", reason: "Poetry metadata check.", tags: ["package-manager", "poetry"] },
    { key: "pipenv", title: "Pipenv package manager", type: "dependency", detected: Boolean(pipfile), source: "Pipfile", reason: pipfile ? "Pipfile exists." : "Pipfile not detected.", tags: ["package-manager", "pipenv"] },
    { key: "fastapi", title: "FastAPI framework", type: "workflow", detected: fastapi, source: "requirements.txt or pyproject.toml", reason: "FastAPI dependency check.", tags: ["backend", "fastapi"] },
    { key: "flask", title: "Flask framework", type: "workflow", detected: flask, source: "requirements.txt or pyproject.toml", reason: "Flask dependency check.", tags: ["backend", "flask"] },
    { key: "django", title: "Django framework", type: "workflow", detected: django, source: "requirements.txt or pyproject.toml", reason: "Django dependency check.", tags: ["backend", "django"] },
    { key: "venv", title: "Python virtual environment", type: "context", detected: venv, source: ".venv or venv", reason: "Virtual environment directory check.", tags: ["virtual-environment"] },
  ];
  return { knowledgeUnits: signals.map(unit).sort((a, b) => a.id.localeCompare(b.id)), warnings: [] };
}

export const pythonPlugin: BrainPackExtractorPlugin = {
  id: "python",
  name: "BrainPack Python Plugin",
  version: VERSION,
  extract: extractPythonKnowledge,
};

export default pythonPlugin;
