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

function hasDependency(content: string, name: string): boolean {
  return content.includes(`"${name}"`) || new RegExp(`(^|\\n)\\s*${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*:`, "m").test(content);
}

function unit(signal: Signal): ExtractedKnowledgeUnit {
  const detection = signal.detected ? "Detected" : "NotDetected";
  const status = signal.detected ? "Detected" : "NeedsReview";
  const confidence = signal.detected ? 1 : 0;
  const content = [`Detection: ${detection}`, `Status: ${status}`, `Confidence: ${confidence}`, `Source: ${signal.source}`, `Reason: ${signal.reason}`].join("\n");
  const base = {
    id: `ku_firebase_${stableHash([signal.key, signal.source, detection]).slice(0, 16)}`,
    type: signal.type,
    title: signal.title,
    content,
    summary: `${signal.title}: ${detection}. ${signal.reason}`,
    priority: signal.priority ?? (signal.detected ? 80 : 20),
    scope: "project",
    source: signal.source,
    version: VERSION,
    tags: Array.from(new Set(["firebase", ...signal.tags])).sort(),
    dependencies: [],
    relatedUnits: [],
    providerCompatibility: {},
    createdAt: FIXED_TIMESTAMP,
    updatedAt: FIXED_TIMESTAMP,
    confidence,
  };
  return { ...base, hash: stableHash(base) };
}

export async function extractFirebaseKnowledge(input: ExtractorPluginInput): Promise<ExtractorPluginResult> {
  const root = path.resolve(input.projectRoot);
  const packageJson = await read(root, "package.json");
  const pubspec = await read(root, "pubspec.yaml");
  const signals = [
    ["core", "Firebase core", "dependency", hasDependency(packageJson, "firebase") || hasDependency(pubspec, "firebase_core"), "package.json/pubspec.yaml", "Firebase core dependency detected.", "No Firebase core dependency detected.", ["core"], 95],
    ["auth", "Firebase authentication", "security", hasDependency(packageJson, "firebase") || hasDependency(pubspec, "firebase_auth"), "package.json/pubspec.yaml", "Firebase authentication dependency detected.", "No Firebase authentication dependency detected.", ["authentication"], 85],
    ["firestore", "Firebase Firestore", "dependency", hasDependency(packageJson, "firebase") || hasDependency(pubspec, "cloud_firestore"), "package.json/pubspec.yaml", "Firestore dependency detected.", "No Firestore dependency detected.", ["firestore"], 85],
    ["storage", "Firebase Storage", "capability", hasDependency(packageJson, "firebase") || hasDependency(pubspec, "firebase_storage"), "package.json/pubspec.yaml", "Firebase storage dependency detected.", "No Firebase storage dependency detected.", ["storage"], 80],
    ["messaging", "Firebase Messaging", "capability", hasDependency(packageJson, "firebase") || hasDependency(pubspec, "firebase_messaging"), "package.json/pubspec.yaml", "Firebase messaging dependency detected.", "No Firebase messaging dependency detected.", ["messaging"], 75],
    ["analytics", "Firebase Analytics", "capability", hasDependency(packageJson, "firebase") || hasDependency(pubspec, "firebase_analytics"), "package.json/pubspec.yaml", "Firebase analytics dependency detected.", "No Firebase analytics dependency detected.", ["analytics"], 75],
    ["crash-reporting", "Firebase Crash Reporting", "testing", hasDependency(packageJson, "firebase") || hasDependency(pubspec, "firebase_crashlytics"), "package.json/pubspec.yaml", "Firebase Crashlytics dependency detected.", "No Firebase Crashlytics dependency detected.", ["crashlytics"], 75],
    ["remote-config", "Firebase Remote Config", "capability", hasDependency(packageJson, "firebase") || hasDependency(pubspec, "firebase_remote_config"), "package.json/pubspec.yaml", "Firebase Remote Config dependency detected.", "No Firebase Remote Config dependency detected.", ["remote-config"], 75],
  ] as const;
  return {
    knowledgeUnits: signals.map(([key, title, type, detected, source, yes, no, tags, priority]) => unit({ key, title, type, detected, source, reason: detected ? yes : no, tags: [...tags], priority })).sort((a, b) => a.id.localeCompare(b.id)),
    warnings: [],
  };
}

export const firebasePlugin: BrainPackExtractorPlugin = {
  id: "firebase",
  name: "BrainPack Firebase Plugin",
  version: VERSION,
  extract: extractFirebaseKnowledge,
};

export default firebasePlugin;
