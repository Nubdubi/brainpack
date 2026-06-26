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

async function readFirst(root: string, files: string[]): Promise<{ source: string; content: string }> {
  for (const file of files) {
    const content = await fs.readFile(path.join(root, file), "utf8").catch(() => "");
    if (content) return { source: file, content };
  }
  return { source: files.join(" or "), content: "" };
}

function unit(signal: Signal): ExtractedKnowledgeUnit {
  const detection = signal.detected ? "Detected" : "NotDetected";
  const status = signal.detected ? "Detected" : "NeedsReview";
  const confidence = signal.detected ? 1 : 0;
  const content = [`Detection: ${detection}`, `Status: ${status}`, `Confidence: ${confidence}`, `Source: ${signal.source}`, `Reason: ${signal.reason}`].join("\n");
  const base = {
    id: `ku_openapi_${stableHash([signal.key, signal.source, detection]).slice(0, 16)}`,
    type: signal.type,
    title: signal.title,
    content,
    summary: `${signal.title}: ${detection}. ${signal.reason}`,
    priority: signal.priority ?? (signal.detected ? 80 : 20),
    scope: "project",
    source: signal.source,
    version: VERSION,
    tags: Array.from(new Set(["openapi", ...signal.tags])).sort(),
    dependencies: [],
    relatedUnits: [],
    providerCompatibility: {},
    createdAt: FIXED_TIMESTAMP,
    updatedAt: FIXED_TIMESTAMP,
    confidence,
  };
  return { ...base, hash: stableHash(base) };
}

export async function extractOpenApiKnowledge(input: ExtractorPluginInput): Promise<ExtractorPluginResult> {
  const root = path.resolve(input.projectRoot);
  const spec = await readFirst(root, ["openapi.yaml", "openapi.yml", "swagger.yaml", "swagger.yml", "swagger.json"]);
  const content = spec.content;
  const signals: Signal[] = [
    { key: "rest-api", title: "OpenAPI REST API", type: "context", detected: Boolean(content), source: spec.source, reason: content ? "OpenAPI or Swagger document detected." : "No OpenAPI or Swagger document detected.", tags: ["rest-api"], priority: 95 },
    { key: "version", title: "OpenAPI version", type: "dependency", detected: /^openapi\s*:|^swagger\s*:/mi.test(content), source: spec.source, reason: /^openapi\s*:|^swagger\s*:/mi.test(content) ? "OpenAPI or Swagger version field detected." : "No version field detected.", tags: ["version"] },
    { key: "endpoints", title: "OpenAPI endpoints", type: "capability", detected: /^paths\s*:/mi.test(content), source: spec.source, reason: /^paths\s*:/mi.test(content) ? "paths section detected." : "No paths section detected.", tags: ["endpoints"] },
    { key: "schemas", title: "OpenAPI schemas", type: "context", detected: /schemas\s*:/i.test(content), source: spec.source, reason: /schemas\s*:/i.test(content) ? "schemas section detected." : "No schemas section detected.", tags: ["schemas"] },
    { key: "authentication", title: "OpenAPI authentication", type: "security", detected: /security\s*:|securitySchemes\s*:/i.test(content), source: spec.source, reason: /security\s*:|securitySchemes\s*:/i.test(content) ? "security or securitySchemes section detected." : "No OpenAPI security section detected.", tags: ["authentication"] },
  ];
  return { knowledgeUnits: signals.map(unit).sort((a, b) => a.id.localeCompare(b.id)), warnings: [] };
}

export const openApiPlugin: BrainPackExtractorPlugin = {
  id: "openapi",
  name: "BrainPack OpenAPI Plugin",
  version: VERSION,
  extract: extractOpenApiKnowledge,
};

export default openApiPlugin;
