import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { BrainPackExtractorPlugin, ExtractedKnowledgeUnit, ExtractorPluginInput, ExtractorPluginResult } from "@brainpack/plugin-api";

const VERSION = "0.1.1";
const FIXED_TIMESTAMP = "1970-01-01T00:00:00.000Z";

type UnitType = ExtractedKnowledgeUnit["type"];
type Signal = { key: string; title: string; type: UnitType; detected: boolean; source: string; reason: string; tags: string[]; priority?: number };

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const record = value as Record<string, unknown>;
  return `{${Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`).join(",")}}`;
}

function stableHash(value: unknown): string {
  return createHash("sha256").update(stableStringify(value)).digest("hex");
}

async function exists(root: string, relativePath: string): Promise<boolean> {
  try {
    await fs.access(path.join(root, relativePath));
    return true;
  } catch {
    return false;
  }
}

async function read(root: string, relativePath: string): Promise<string> {
  try {
    return await fs.readFile(path.join(root, relativePath), "utf8");
  } catch {
    return "";
  }
}

function hasDependency(content: string, name: string): boolean {
  return content.includes(`"${name}"`) || new RegExp(`(^|\\n)\\s*${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*:`, "m").test(content);
}

function unit(signal: Signal): ExtractedKnowledgeUnit {
  const detection = signal.detected ? "Detected" : "NotDetected";
  const status = signal.detected ? "Detected" : "NeedsReview";
  const confidence = signal.detected ? 1 : 0;
  const content = [
    `Detection: ${detection}`,
    `Status: ${status}`,
    `Confidence: ${confidence}`,
    `Source: ${signal.source}`,
    `Reason: ${signal.reason}`,
  ].join("\n");
  const base = {
    id: `ku_supabase_${stableHash([signal.key, signal.source, detection]).slice(0, 16)}`,
    type: signal.type,
    title: signal.title,
    content,
    summary: `${signal.title}: ${detection}. ${signal.reason}`,
    priority: signal.priority ?? (signal.detected ? 80 : 20),
    scope: "project",
    source: signal.source,
    version: VERSION,
    tags: Array.from(new Set(["supabase", ...signal.tags])).sort(),
    dependencies: [],
    relatedUnits: [],
    providerCompatibility: {},
    createdAt: FIXED_TIMESTAMP,
    updatedAt: FIXED_TIMESTAMP,
    confidence,
  };
  return { ...base, hash: stableHash(base) };
}

export async function extractSupabaseKnowledge(input: ExtractorPluginInput): Promise<ExtractorPluginResult> {
  const root = path.resolve(input.projectRoot);
  const packageJson = await read(root, "package.json");
  const pubspec = await read(root, "pubspec.yaml");
  const config = await read(root, "supabase/config.toml");
  const migrations = await exists(root, "supabase/migrations");
  const functions = await exists(root, "supabase/functions");
  const js = hasDependency(packageJson, "@supabase/supabase-js");
  const flutter = hasDependency(pubspec, "supabase_flutter") || hasDependency(pubspec, "supabase");
  const configPresent = Boolean(config);
  const any = js || flutter || configPresent || migrations || functions;
  const rls = config.toLowerCase().includes("rls") || migrations;

  const signals: Signal[] = [
    { key: "backend", title: "Supabase backend", type: "dependency", detected: any, source: any ? "supabase" : "project", reason: any ? "Supabase dependency or project directory detected." : "No Supabase signal detected.", tags: ["backend"], priority: 95 },
    { key: "auth", title: "Supabase authentication", type: "security", detected: js || flutter, source: js ? "package.json" : "pubspec.yaml", reason: js || flutter ? "Supabase client dependency can support authentication." : "No Supabase client dependency detected.", tags: ["authentication"] },
    { key: "storage", title: "Supabase storage", type: "capability", detected: any, source: any ? "supabase" : "project", reason: any ? "Supabase project signal detected; storage may be configured in Supabase." : "No Supabase storage signal detected.", tags: ["storage"] },
    { key: "realtime", title: "Supabase realtime", type: "capability", detected: js || flutter, source: js ? "package.json" : "pubspec.yaml", reason: js || flutter ? "Supabase client dependency detected." : "No Supabase realtime client signal detected.", tags: ["realtime"] },
    { key: "edge-functions", title: "Supabase Edge Functions", type: "capability", detected: functions, source: "supabase/functions", reason: functions ? "supabase/functions directory exists." : "No supabase/functions directory detected.", tags: ["edge-functions"] },
    { key: "database", title: "Supabase database", type: "dependency", detected: configPresent || migrations, source: configPresent ? "supabase/config.toml" : "supabase/migrations", reason: configPresent || migrations ? "Supabase configuration or migrations detected." : "No Supabase database signal detected.", tags: ["database"] },
    { key: "migrations", title: "Supabase migrations", type: "workflow", detected: migrations, source: "supabase/migrations", reason: migrations ? "supabase/migrations directory exists." : "No supabase/migrations directory detected.", tags: ["migrations"] },
    { key: "rls", title: "Supabase Row Level Security (RLS)", type: "security", detected: rls, source: rls ? "supabase/config.toml or supabase/migrations" : "project", reason: rls ? "RLS-related configuration or migrations detected." : "No RLS signal detected.", tags: ["rls"] },
  ];
  return { knowledgeUnits: signals.map(unit).sort((a, b) => a.id.localeCompare(b.id)), warnings: [] };
}

export const supabasePlugin: BrainPackExtractorPlugin = {
  id: "supabase",
  name: "BrainPack Supabase Plugin",
  version: VERSION,
  extract: extractSupabaseKnowledge,
};

export default supabasePlugin;
