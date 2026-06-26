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

function unit(signal: Signal): ExtractedKnowledgeUnit {
  const detection = signal.detected ? "Detected" : "NotDetected";
  const status = signal.detected ? "Detected" : "NeedsReview";
  const confidence = signal.detected ? 1 : 0;
  const content = [`Detection: ${detection}`, `Status: ${status}`, `Confidence: ${confidence}`, `Source: ${signal.source}`, `Reason: ${signal.reason}`].join("\n");
  const base = {
    id: `ku_docker_${stableHash([signal.key, signal.source, detection]).slice(0, 16)}`,
    type: signal.type,
    title: signal.title,
    content,
    summary: `${signal.title}: ${detection}. ${signal.reason}`,
    priority: signal.priority ?? (signal.detected ? 80 : 20),
    scope: "project",
    source: signal.source,
    version: VERSION,
    tags: Array.from(new Set(["docker", ...signal.tags])).sort(),
    dependencies: [],
    relatedUnits: [],
    providerCompatibility: {},
    createdAt: FIXED_TIMESTAMP,
    updatedAt: FIXED_TIMESTAMP,
    confidence,
  };
  return { ...base, hash: stableHash(base) };
}

export async function extractDockerKnowledge(input: ExtractorPluginInput): Promise<ExtractorPluginResult> {
  const root = path.resolve(input.projectRoot);
  const dockerfile = await read(root, "Dockerfile");
  const compose = (await read(root, "docker-compose.yml")) || (await read(root, "compose.yaml"));
  const dockerignore = await read(root, ".dockerignore");
  const signals: Signal[] = [
    { key: "container", title: "Docker container", type: "dependency", detected: Boolean(dockerfile), source: "Dockerfile", reason: dockerfile ? "Dockerfile exists." : "Dockerfile not detected.", tags: ["container"], priority: 95 },
    { key: "services", title: "Docker services", type: "workflow", detected: Boolean(compose), source: compose ? "docker-compose.yml or compose.yaml" : "project", reason: compose ? "Compose file exists." : "Compose file not detected.", tags: ["services"], priority: 90 },
    { key: "build", title: "Docker build", type: "workflow", detected: /^FROM\s+/mi.test(dockerfile) || /build\s*:/i.test(compose), source: "Dockerfile or compose", reason: /^FROM\s+/mi.test(dockerfile) || /build\s*:/i.test(compose) ? "Docker build signal detected." : "No Docker build signal detected.", tags: ["build"] },
    { key: "runtime", title: "Docker runtime", type: "context", detected: /^CMD\s+|^ENTRYPOINT\s+/mi.test(dockerfile), source: "Dockerfile", reason: /^CMD\s+|^ENTRYPOINT\s+/mi.test(dockerfile) ? "Dockerfile runtime instruction detected." : "No runtime instruction detected.", tags: ["runtime"] },
    { key: "networking", title: "Docker networking", type: "context", detected: /^EXPOSE\s+/mi.test(dockerfile) || /ports\s*:|networks\s*:/i.test(compose), source: "Dockerfile or compose", reason: /^EXPOSE\s+/mi.test(dockerfile) || /ports\s*:|networks\s*:/i.test(compose) ? "Container networking signal detected." : "No networking signal detected.", tags: ["networking"] },
    { key: "dockerignore", title: "Docker ignore rules", type: "coding_rule", detected: Boolean(dockerignore), source: ".dockerignore", reason: dockerignore ? ".dockerignore exists." : ".dockerignore not detected.", tags: ["ignore"] },
  ];
  return { knowledgeUnits: signals.map(unit).sort((a, b) => a.id.localeCompare(b.id)), warnings: [] };
}

export const dockerPlugin: BrainPackExtractorPlugin = {
  id: "docker",
  name: "BrainPack Docker Plugin",
  version: VERSION,
  extract: extractDockerKnowledge,
};

export default dockerPlugin;
