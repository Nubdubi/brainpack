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

async function source(root: string): Promise<string> {
  const files = ["app/page.tsx", "app/layout.tsx", "app/api/route.ts", "pages/index.tsx", "pages/api/hello.ts", "middleware.ts", "next.config.js", "next.config.mjs"];
  return (await Promise.all(files.map((file) => read(root, file)))).join("\n");
}

function unit(signal: Signal): ExtractedKnowledgeUnit {
  const detection = signal.detected ? "Detected" : "NotDetected";
  const status = signal.detected ? "Detected" : "NeedsReview";
  const confidence = signal.detected ? 1 : 0;
  const content = [`Detection: ${detection}`, `Status: ${status}`, `Confidence: ${confidence}`, `Source: ${signal.source}`, `Reason: ${signal.reason}`].join("\n");
  const base = {
    id: `ku_nextjs_${stableHash([signal.key, signal.source, detection]).slice(0, 16)}`,
    type: signal.type,
    title: signal.title,
    content,
    summary: `${signal.title}: ${detection}. ${signal.reason}`,
    priority: signal.priority ?? (signal.detected ? 80 : 20),
    scope: "project",
    source: signal.source,
    version: VERSION,
    tags: Array.from(new Set(["nextjs", ...signal.tags])).sort(),
    dependencies: [],
    relatedUnits: [],
    providerCompatibility: {},
    createdAt: FIXED_TIMESTAMP,
    updatedAt: FIXED_TIMESTAMP,
    confidence,
  };
  return { ...base, hash: stableHash(base) };
}

export async function extractNextJsKnowledge(input: ExtractorPluginInput): Promise<ExtractorPluginResult> {
  const root = path.resolve(input.projectRoot);
  const packageJson = await read(root, "package.json");
  const content = await source(root);
  const appRouter = await exists(root, "app") || await exists(root, "src/app");
  const pagesRouter = await exists(root, "pages") || await exists(root, "src/pages");
  const signals: Signal[] = [
    { key: "nextjs", title: "Next.js framework", type: "context", detected: hasDependency(packageJson, "next"), source: "package.json", reason: hasDependency(packageJson, "next") ? "next dependency detected." : "next dependency not detected.", tags: ["framework"], priority: 95 },
    { key: "app-router", title: "Next.js App Router", type: "workflow", detected: appRouter, source: "app", reason: appRouter ? "app directory exists." : "app directory not detected.", tags: ["routing", "app-router"] },
    { key: "pages-router", title: "Next.js Pages Router", type: "workflow", detected: pagesRouter, source: "pages", reason: pagesRouter ? "pages directory exists." : "pages directory not detected.", tags: ["routing", "pages-router"] },
    { key: "server-components", title: "Next.js Server Components", type: "architecture", detected: appRouter && !/['\"]use client['\"]/.test(content), source: "app", reason: appRouter ? "App Router files are present; no use client directive in sampled files." : "App Router files not detected.", tags: ["server-components"] },
    { key: "route-handlers", title: "Next.js Route Handlers", type: "workflow", detected: await exists(root, "app/api/route.ts") || await exists(root, "app/api/route.js"), source: "app/api/route", reason: "Route handler file check.", tags: ["api", "route-handlers"] },
    { key: "middleware", title: "Next.js Middleware", type: "workflow", detected: await exists(root, "middleware.ts") || await exists(root, "middleware.js"), source: "middleware", reason: "Middleware file check.", tags: ["middleware"] },
    { key: "api-routes", title: "Next.js API Routes", type: "workflow", detected: await exists(root, "pages/api") || await exists(root, "src/pages/api"), source: "pages/api", reason: "API routes directory check.", tags: ["api-routes"] },
    { key: "isr", title: "Next.js ISR", type: "workflow", detected: /revalidate\s*[:=]/.test(content), source: "app or pages", reason: "revalidate signal check.", tags: ["isr"] },
    { key: "ssg", title: "Next.js SSG", type: "workflow", detected: /getStaticProps|generateStaticParams/.test(content), source: "app or pages", reason: "Static generation function check.", tags: ["ssg"] },
    { key: "ssr", title: "Next.js SSR", type: "workflow", detected: /getServerSideProps/.test(content), source: "pages", reason: "getServerSideProps check.", tags: ["ssr"] },
    { key: "image", title: "Next.js Image Optimization", type: "capability", detected: /next\/image/.test(content), source: "app or pages", reason: "next/image import check.", tags: ["image"] },
    { key: "metadata", title: "Next.js Metadata API", type: "capability", detected: /metadata\s*=|generateMetadata/.test(content), source: "app", reason: "metadata export check.", tags: ["metadata"] },
  ];
  return { knowledgeUnits: signals.map(unit).sort((a, b) => a.id.localeCompare(b.id)), warnings: [] };
}

export const nextJsPlugin: BrainPackExtractorPlugin = {
  id: "nextjs",
  name: "BrainPack Next.js Plugin",
  version: VERSION,
  extract: extractNextJsKnowledge,
};

export default nextJsPlugin;
