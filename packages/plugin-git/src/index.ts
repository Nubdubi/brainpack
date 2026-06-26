import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { BrainPackExtractorPlugin, ExtractedKnowledgeUnit, ExtractorPluginInput, ExtractorPluginResult } from "@brainpack/plugin-api";

const VERSION = "0.1.1";
const FIXED_TIMESTAMP = "1970-01-01T00:00:00.000Z";
type Signal = { key: string; title: string; type: string; detected: boolean; source: string; reason: string; tags: string[]; content?: string; priority?: number };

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

function unit(signal: Signal): ExtractedKnowledgeUnit {
  const detection = signal.detected ? "Detected" : "NotDetected";
  const status = signal.detected ? "Detected" : "NeedsReview";
  const confidence = signal.detected ? 1 : 0;
  const content = [`Detection: ${detection}`, `Status: ${status}`, `Confidence: ${confidence}`, `Source: ${signal.source}`, `Reason: ${signal.reason}`, signal.content ? `Detail: ${signal.content}` : ""].filter(Boolean).join("\n");
  const base = {
    id: `ku_git_${stableHash([signal.key, signal.source, detection, signal.content ?? ""]).slice(0, 16)}`,
    type: signal.type,
    title: signal.title,
    content,
    summary: `${signal.title}: ${detection}. ${signal.reason}`,
    priority: signal.priority ?? (signal.detected ? 80 : 20),
    scope: "project",
    source: signal.source,
    version: VERSION,
    tags: Array.from(new Set(["git", ...signal.tags])).sort(),
    dependencies: [],
    relatedUnits: [],
    providerCompatibility: {},
    createdAt: FIXED_TIMESTAMP,
    updatedAt: FIXED_TIMESTAMP,
    confidence,
  };
  return { ...base, hash: stableHash(base) };
}

function parseBranch(head: string): string {
  const trimmed = head.trim();
  return trimmed.startsWith("ref: refs/heads/") ? trimmed.replace("ref: refs/heads/", "") : trimmed;
}

function parseRemotes(config: string): string {
  return config.split("\n").filter((line) => line.trim().startsWith("url =")).map((line) => line.split("=").slice(1).join("=").trim()).sort().join(", ");
}

export async function extractGitKnowledge(input: ExtractorPluginInput): Promise<ExtractorPluginResult> {
  const root = path.resolve(input.projectRoot);
  const gitDir = await exists(root, ".git");
  const ignore = await exists(root, ".gitignore");
  const head = await read(root, ".git/HEAD");
  const config = await read(root, ".git/config");
  const commit = await read(root, ".git/refs/heads/main") || await read(root, ".git/ORIG_HEAD");
  const tags = await fs.readdir(path.join(root, ".git", "refs", "tags")).catch(() => []);
  const branch = parseBranch(head);
  const remote = parseRemotes(config);
  const signals: Signal[] = [
    { key: "repository", title: "Git repository", type: "context", detected: gitDir, source: ".git", reason: gitDir ? ".git directory exists." : ".git directory not detected.", tags: ["repository"], priority: 95 },
    { key: "version-control", title: "Git version control", type: "workflow", detected: gitDir, source: ".git", reason: gitDir ? "Local Git metadata detected." : "No local Git metadata detected.", tags: ["version-control"], priority: 90 },
    { key: "gitignore", title: "Git ignore rules", type: "coding_rule", detected: ignore, source: ".gitignore", reason: ignore ? ".gitignore exists." : ".gitignore not detected.", tags: ["ignore"] },
    { key: "branch", title: "Git branch", type: "context", detected: Boolean(branch), source: ".git/HEAD", reason: branch ? "Git HEAD identifies a branch or commit." : "Git HEAD not detected.", tags: ["branch"], content: branch },
    { key: "branch-strategy", title: "Git branch strategy", type: "workflow", detected: Boolean(branch), source: ".git/HEAD", reason: branch ? "Current branch metadata is available locally." : "No branch strategy signal detected.", tags: ["branch-strategy"], content: branch },
    { key: "remote", title: "Git remote", type: "provider", detected: Boolean(remote), source: ".git/config", reason: remote ? "Git remote URL found locally." : "No Git remote found locally.", tags: ["remote"], content: remote },
    { key: "tags", title: "Git tags", type: "context", detected: tags.length > 0, source: ".git/refs/tags", reason: tags.length > 0 ? "Local Git tags found." : "No local Git tags found.", tags: ["tags"], content: tags.sort().join(", ") },
    { key: "commit-metadata", title: "Git commit metadata", type: "context", detected: Boolean(commit.trim()), source: ".git/refs/heads/main or .git/ORIG_HEAD", reason: commit.trim() ? "Local commit reference detected." : "No local commit reference detected.", tags: ["commit"], content: commit.trim() },
  ];
  return { knowledgeUnits: signals.map(unit).sort((a, b) => a.id.localeCompare(b.id)), warnings: [] };
}

export const gitPlugin: BrainPackExtractorPlugin = {
  id: "git",
  name: "BrainPack Git Plugin",
  version: VERSION,
  extract: extractGitKnowledge,
};

export default gitPlugin;
