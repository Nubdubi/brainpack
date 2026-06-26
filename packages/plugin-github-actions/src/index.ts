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

async function workflowFiles(root: string): Promise<Array<{ name: string; content: string }>> {
  const workflowRoot = path.join(root, ".github", "workflows");
  const entries = await fs.readdir(workflowRoot).catch(() => []);
  const files: Array<{ name: string; content: string }> = [];
  for (const name of entries.filter((entry) => entry.endsWith(".yml") || entry.endsWith(".yaml")).sort()) {
    files.push({ name, content: await fs.readFile(path.join(workflowRoot, name), "utf8").catch(() => "") });
  }
  return files;
}

function unit(signal: Signal): ExtractedKnowledgeUnit {
  const detection = signal.detected ? "Detected" : "NotDetected";
  const status = signal.detected ? "Detected" : "NeedsReview";
  const confidence = signal.detected ? 1 : 0;
  const content = [`Detection: ${detection}`, `Status: ${status}`, `Confidence: ${confidence}`, `Source: ${signal.source}`, `Reason: ${signal.reason}`].join("\n");
  const base = {
    id: `ku_github_actions_${stableHash([signal.key, signal.source, detection]).slice(0, 16)}`,
    type: signal.type,
    title: signal.title,
    content,
    summary: `${signal.title}: ${detection}. ${signal.reason}`,
    priority: signal.priority ?? (signal.detected ? 80 : 20),
    scope: "project",
    source: signal.source,
    version: VERSION,
    tags: Array.from(new Set(["github-actions", ...signal.tags])).sort(),
    dependencies: [],
    relatedUnits: [],
    providerCompatibility: {},
    createdAt: FIXED_TIMESTAMP,
    updatedAt: FIXED_TIMESTAMP,
    confidence,
  };
  return { ...base, hash: stableHash(base) };
}

export async function extractGitHubActionsKnowledge(input: ExtractorPluginInput): Promise<ExtractorPluginResult> {
  const root = path.resolve(input.projectRoot);
  const files = await workflowFiles(root);
  const combined = files.map((file) => file.content).join("\n");
  const signals: Signal[] = [
    { key: "workflows", title: "GitHub Actions workflows", type: "workflow", detected: files.length > 0, source: ".github/workflows", reason: files.length > 0 ? `${files.length} workflow file(s) detected.` : "No workflow files detected.", tags: ["workflow"], priority: 95 },
    { key: "ci", title: "GitHub Actions CI", type: "testing", detected: /on\s*:|pull_request|push/i.test(combined), source: ".github/workflows", reason: /on\s*:|pull_request|push/i.test(combined) ? "Workflow trigger detected." : "No workflow trigger detected.", tags: ["ci"] },
    { key: "cd", title: "GitHub Actions CD", type: "workflow", detected: /deploy|release|environment\s*:/i.test(combined), source: ".github/workflows", reason: /deploy|release|environment\s*:/i.test(combined) ? "Deployment or release signal detected." : "No CD signal detected.", tags: ["cd"] },
    { key: "build", title: "GitHub Actions build", type: "workflow", detected: /build|pnpm build|npm run build|yarn build/i.test(combined), source: ".github/workflows", reason: /build|pnpm build|npm run build|yarn build/i.test(combined) ? "Build step signal detected." : "No build step signal detected.", tags: ["build"] },
    { key: "test", title: "GitHub Actions test", type: "testing", detected: /test|pnpm test|npm test|yarn test/i.test(combined), source: ".github/workflows", reason: /test|pnpm test|npm test|yarn test/i.test(combined) ? "Test step signal detected." : "No test step signal detected.", tags: ["test"] },
    { key: "release", title: "GitHub Actions release", type: "workflow", detected: /release|tag|gh release/i.test(combined), source: ".github/workflows", reason: /release|tag|gh release/i.test(combined) ? "Release signal detected." : "No release signal detected.", tags: ["release"] },
    { key: "deploy", title: "GitHub Actions deploy", type: "workflow", detected: /deploy|environment\s*:/i.test(combined), source: ".github/workflows", reason: /deploy|environment\s*:/i.test(combined) ? "Deploy signal detected." : "No deploy signal detected.", tags: ["deploy"] },
  ];
  return { knowledgeUnits: signals.map(unit).sort((a, b) => a.id.localeCompare(b.id)), warnings: [] };
}

export const githubActionsPlugin: BrainPackExtractorPlugin = {
  id: "github-actions",
  name: "BrainPack GitHub Actions Plugin",
  version: VERSION,
  extract: extractGitHubActionsKnowledge,
};

export default githubActionsPlugin;
