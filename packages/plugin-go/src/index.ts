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

function tokenPresent(content: string, token: string): boolean {
  return content.toLowerCase().includes(token.toLowerCase());
}

function unit(signal: Signal): ExtractedKnowledgeUnit {
  const detection = signal.detected ? "Detected" : "NotDetected";
  const status = signal.detected ? "Detected" : "NeedsReview";
  const confidence = signal.detected ? 1 : 0;
  const content = [`Detection: ${detection}`, `Status: ${status}`, `Confidence: ${confidence}`, `Source: ${signal.source}`, `Reason: ${signal.reason}`].join("\n");
  const base = {
    id: `ku_go_${stableHash([signal.key, signal.source, detection]).slice(0, 16)}`,
    type: signal.type,
    title: signal.title,
    content,
    summary: `${signal.title}: ${detection}. ${signal.reason}`,
    priority: signal.priority ?? (signal.detected ? 80 : 20),
    scope: "project",
    source: signal.source,
    version: VERSION,
    tags: Array.from(new Set(["go", ...signal.tags])).sort(),
    dependencies: [],
    relatedUnits: [],
    providerCompatibility: {},
    createdAt: FIXED_TIMESTAMP,
    updatedAt: FIXED_TIMESTAMP,
    confidence,
  };
  return { ...base, hash: stableHash(base) };
}

export async function extractGoKnowledge(input: ExtractorPluginInput): Promise<ExtractorPluginResult> {
  const root = path.resolve(input.projectRoot);
  const goMod = await read(root, "go.mod");
  const goSum = await read(root, "go.sum");
  const main = `${await read(root, "main.go")}\n${await read(root, "cmd/server/main.go")}`;
  const combined = `${goMod}\n${main}`;
  const signals: Signal[] = [
    { key: "gomod", title: "Go module", type: "dependency", detected: Boolean(goMod), source: "go.mod", reason: goMod ? "go.mod exists." : "go.mod not detected.", tags: ["module"], priority: 95 },
    { key: "gosum", title: "Go dependency lock", type: "dependency", detected: Boolean(goSum), source: "go.sum", reason: goSum ? "go.sum exists." : "go.sum not detected.", tags: ["dependency-lock"] },
    { key: "gin", title: "Gin framework", type: "workflow", detected: tokenPresent(combined, "github.com/gin-gonic/gin"), source: "go.mod or source", reason: "Gin module check.", tags: ["backend", "gin"] },
    { key: "echo", title: "Echo framework", type: "workflow", detected: tokenPresent(combined, "github.com/labstack/echo"), source: "go.mod or source", reason: "Echo module check.", tags: ["backend", "echo"] },
    { key: "fiber", title: "Fiber framework", type: "workflow", detected: tokenPresent(combined, "github.com/gofiber/fiber"), source: "go.mod or source", reason: "Fiber module check.", tags: ["backend", "fiber"] },
    { key: "chi", title: "Chi router", type: "workflow", detected: tokenPresent(combined, "github.com/go-chi/chi"), source: "go.mod or source", reason: "Chi module check.", tags: ["backend", "chi"] },
    { key: "stdlib", title: "Go standard library HTTP", type: "workflow", detected: tokenPresent(main, "net/http"), source: "main.go", reason: "net/http import check.", tags: ["standard-library", "http"] },
  ];
  return { knowledgeUnits: signals.map(unit).sort((a, b) => a.id.localeCompare(b.id)), warnings: [] };
}

export const goPlugin: BrainPackExtractorPlugin = {
  id: "go",
  name: "BrainPack Go Plugin",
  version: VERSION,
  extract: extractGoKnowledge,
};

export default goPlugin;
