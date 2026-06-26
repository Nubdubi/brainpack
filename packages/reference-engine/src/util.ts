import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { KnowledgeUnit, KnowledgeUnitType, ProviderName } from "./types.js";

export const FIXED_TIMESTAMP = "1970-01-01T00:00:00.000Z";

export const KNOWLEDGE_TYPES: KnowledgeUnitType[] = [
  "architecture",
  "coding_rule",
  "business_rule",
  "decision",
  "memory",
  "workflow",
  "capability",
  "provider",
  "dependency",
  "security",
  "testing",
  "prompt",
  "context",
  "intent",
  "tool",
  "plugin"
];

export const PROVIDERS: ProviderName[] = [
  "generic",
  "codex",
  "chatgpt",
  "claude",
  "gemini",
  "cursor",
  "windsurf"
];

export function stableHash(value: unknown): string {
  return createHash("sha256").update(stableStringify(value)).digest("hex");
}

export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(",")}]`;
  }
  const record = value as Record<string, unknown>;
  return `{${Object.keys(record)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`)
    .join(",")}}`;
}

export function normalizeType(value: unknown): KnowledgeUnitType {
  return KNOWLEDGE_TYPES.includes(value as KnowledgeUnitType) ? (value as KnowledgeUnitType) : "context";
}

export function normalizeProvider(value: string): ProviderName {
  return PROVIDERS.includes(value as ProviderName) ? (value as ProviderName) : "generic";
}

export function normalizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return Array.from(
    new Set(
      value
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean)
    )
  ).sort();
}

export function normalizePriority(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 50;
  }
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function normalizeConfidence(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 1;
  }
  return Math.max(0, Math.min(1, value));
}

export function normalizeTimestamp(value: unknown): string {
  if (typeof value !== "string") {
    return FIXED_TIMESTAMP;
  }
  const time = Date.parse(value);
  if (Number.isNaN(time)) {
    return FIXED_TIMESTAMP;
  }
  return new Date(time).toISOString();
}

export function summarize(content: string, provided?: unknown): string {
  if (typeof provided === "string" && provided.trim()) {
    return provided.trim();
  }
  const compact = content.replace(/\s+/g, " ").trim();
  return compact.length <= 240 ? compact : `${compact.slice(0, 237)}...`;
}

export function estimateTokens(content: string): number {
  if (!content) {
    return 0;
  }
  return Math.ceil(content.length / 4);
}

export async function pathExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

export function unitHashPayload(unit: Omit<KnowledgeUnit, "hash">): unknown {
  return {
    id: unit.id,
    type: unit.type,
    title: unit.title,
    content: unit.content,
    summary: unit.summary,
    priority: unit.priority,
    scope: unit.scope,
    source: unit.source,
    version: unit.version,
    tags: unit.tags,
    dependencies: unit.dependencies,
    relatedUnits: unit.relatedUnits,
    providerCompatibility: unit.providerCompatibility,
    createdAt: unit.createdAt,
    updatedAt: unit.updatedAt,
    confidence: unit.confidence
  };
}

export function titleFromPath(relativePath: string): string {
  return path.basename(relativePath).replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim() || relativePath;
}
