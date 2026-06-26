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

function hasDependency(packageJson: string, name: string): boolean {
  return packageJson.includes(`"${name}"`);
}

function unit(signal: Signal): ExtractedKnowledgeUnit {
  const detection = signal.detected ? "Detected" : "NotDetected";
  const status = signal.detected ? "Detected" : "NeedsReview";
  const confidence = signal.detected ? 1 : 0;
  const content = [`Detection: ${detection}`, `Status: ${status}`, `Confidence: ${confidence}`, `Source: ${signal.source}`, `Reason: ${signal.reason}`].join("\n");
  const base = {
    id: `ku_nodejs_${stableHash([signal.key, signal.source, detection]).slice(0, 16)}`,
    type: signal.type,
    title: signal.title,
    content,
    summary: `${signal.title}: ${detection}. ${signal.reason}`,
    priority: signal.priority ?? (signal.detected ? 80 : 20),
    scope: "project",
    source: signal.source,
    version: VERSION,
    tags: Array.from(new Set(["nodejs", ...signal.tags])).sort(),
    dependencies: [],
    relatedUnits: [],
    providerCompatibility: {},
    createdAt: FIXED_TIMESTAMP,
    updatedAt: FIXED_TIMESTAMP,
    confidence,
  };
  return { ...base, hash: stableHash(base) };
}

export async function extractNodeJsKnowledge(input: ExtractorPluginInput): Promise<ExtractorPluginResult> {
  const root = path.resolve(input.projectRoot);
  const packageJson = await read(root, "package.json");
  const source = `${await read(root, "src/index.js")}\n${await read(root, "src/server.js")}\n${await read(root, "index.js")}`;
  const esm = /"type"\s*:\s*"module"/.test(packageJson) || /\bimport\s+.+\s+from\b/.test(source);
  const commonjs = /\brequire\s*\(/.test(source) || /module\.exports/.test(source);
  const packageManager = await exists(root, "pnpm-lock.yaml") ? "pnpm" : await exists(root, "yarn.lock") ? "yarn" : await exists(root, "package-lock.json") ? "npm" : "package.json";
  const signals: Signal[] = [
    { key: "runtime", title: "Node.js runtime", type: "context", detected: Boolean(packageJson), source: "package.json", reason: packageJson ? "package.json exists." : "package.json not detected.", tags: ["runtime"], priority: 95 },
    { key: "express", title: "Express backend", type: "workflow", detected: hasDependency(packageJson, "express"), source: "package.json", reason: "Express dependency check.", tags: ["backend", "express"] },
    { key: "fastify", title: "Fastify backend", type: "workflow", detected: hasDependency(packageJson, "fastify"), source: "package.json", reason: "Fastify dependency check.", tags: ["backend", "fastify"] },
    { key: "koa", title: "Koa backend", type: "workflow", detected: hasDependency(packageJson, "koa"), source: "package.json", reason: "Koa dependency check.", tags: ["backend", "koa"] },
    { key: "nestjs", title: "NestJS indicators", type: "architecture", detected: hasDependency(packageJson, "@nestjs/core"), source: "package.json", reason: "NestJS dependency check.", tags: ["backend", "nestjs"] },
    { key: "dotenv", title: "dotenv configuration", type: "dependency", detected: hasDependency(packageJson, "dotenv") || await exists(root, ".env"), source: "package.json or .env", reason: "dotenv dependency or .env file check.", tags: ["configuration", "dotenv"] },
    { key: "esm", title: "ESM module system", type: "context", detected: esm, source: "package.json or source", reason: "ESM signal check.", tags: ["configuration", "esm"] },
    { key: "commonjs", title: "CommonJS module system", type: "context", detected: commonjs, source: "source", reason: "CommonJS signal check.", tags: ["configuration", "commonjs"] },
    { key: "package-manager", title: `Node.js package manager: ${packageManager}`, type: "dependency", detected: Boolean(packageJson), source: packageManager, reason: `${packageManager} indicator selected from local files.`, tags: ["package-manager", packageManager] },
  ];
  return { knowledgeUnits: signals.map(unit).sort((a, b) => a.id.localeCompare(b.id)), warnings: [] };
}

export const nodeJsPlugin: BrainPackExtractorPlugin = {
  id: "nodejs",
  name: "BrainPack Node.js Plugin",
  version: VERSION,
  extract: extractNodeJsKnowledge,
};

export default nodeJsPlugin;
