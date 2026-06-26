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

async function readSource(root: string): Promise<string> {
  const files = ["src/App.jsx", "src/App.tsx", "src/main.jsx", "src/main.tsx", "src/index.jsx", "src/index.tsx", "app/page.tsx", "pages/index.tsx"];
  const values = await Promise.all(files.map((file) => read(root, file)));
  return values.join("\n");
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
    id: `ku_react_${stableHash([signal.key, signal.source, detection]).slice(0, 16)}`,
    type: signal.type,
    title: signal.title,
    content,
    summary: `${signal.title}: ${detection}. ${signal.reason}`,
    priority: signal.priority ?? (signal.detected ? 80 : 20),
    scope: "project",
    source: signal.source,
    version: VERSION,
    tags: Array.from(new Set(["react", ...signal.tags])).sort(),
    dependencies: [],
    relatedUnits: [],
    providerCompatibility: {},
    createdAt: FIXED_TIMESTAMP,
    updatedAt: FIXED_TIMESTAMP,
    confidence,
  };
  return { ...base, hash: stableHash(base) };
}

export async function extractReactKnowledge(input: ExtractorPluginInput): Promise<ExtractorPluginResult> {
  const root = path.resolve(input.projectRoot);
  const packageJson = await read(root, "package.json");
  const source = await readSource(root);
  const signals: Signal[] = [
    { key: "react", title: "React framework", type: "context", detected: hasDependency(packageJson, "react"), source: "package.json", reason: hasDependency(packageJson, "react") ? "react dependency detected." : "react dependency not detected.", tags: ["framework"], priority: 95 },
    { key: "react-dom", title: "React DOM", type: "dependency", detected: hasDependency(packageJson, "react-dom"), source: "package.json", reason: hasDependency(packageJson, "react-dom") ? "react-dom dependency detected." : "react-dom dependency not detected.", tags: ["dom"] },
    { key: "jsx", title: "JSX usage", type: "context", detected: /<[A-Z][A-Za-z0-9]*/.test(source), source: "src", reason: /<[A-Z][A-Za-z0-9]*/.test(source) ? "JSX-like component syntax detected in common source files." : "No JSX signal detected in common source files.", tags: ["jsx"] },
    { key: "tsx", title: "TSX usage", type: "context", detected: Boolean(await read(root, "src/App.tsx")) || Boolean(await read(root, "src/main.tsx")), source: "src", reason: "TSX indicator based on common .tsx files.", tags: ["tsx"] },
    { key: "hooks", title: "React Hooks", type: "workflow", detected: /use(State|Effect|Memo|Callback|Reducer|Context)\s*\(/.test(source), source: "src", reason: /use(State|Effect|Memo|Callback|Reducer|Context)\s*\(/.test(source) ? "React hook call detected." : "React hook call not detected.", tags: ["hooks"] },
    { key: "context-api", title: "React Context API", type: "workflow", detected: /createContext\s*\(|useContext\s*\(/.test(source), source: "src", reason: /createContext\s*\(|useContext\s*\(/.test(source) ? "Context API usage detected." : "Context API usage not detected.", tags: ["context-api"] },
    { key: "redux", title: "Redux state management", type: "workflow", detected: hasDependency(packageJson, "redux") || hasDependency(packageJson, "@reduxjs/toolkit"), source: "package.json", reason: "Redux dependency check.", tags: ["state-management", "redux"] },
    { key: "zustand", title: "Zustand state management", type: "workflow", detected: hasDependency(packageJson, "zustand"), source: "package.json", reason: "Zustand dependency check.", tags: ["state-management", "zustand"] },
    { key: "recoil", title: "Recoil state management", type: "workflow", detected: hasDependency(packageJson, "recoil"), source: "package.json", reason: "Recoil dependency check.", tags: ["state-management", "recoil"] },
    { key: "jotai", title: "Jotai state management", type: "workflow", detected: hasDependency(packageJson, "jotai"), source: "package.json", reason: "Jotai dependency check.", tags: ["state-management", "jotai"] },
    { key: "react-query", title: "React Query / TanStack Query", type: "workflow", detected: hasDependency(packageJson, "@tanstack/react-query") || hasDependency(packageJson, "react-query"), source: "package.json", reason: "React Query dependency check.", tags: ["data-fetching", "react-query"] },
  ];
  return { knowledgeUnits: signals.map(unit).sort((a, b) => a.id.localeCompare(b.id)), warnings: [] };
}

export const reactPlugin: BrainPackExtractorPlugin = {
  id: "react",
  name: "BrainPack React Plugin",
  version: VERSION,
  extract: extractReactKnowledge,
};

export default reactPlugin;
