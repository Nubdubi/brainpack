import { readFileSync } from "node:fs";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { DeltaResult, ProviderContext, ProviderName } from "./types.js";
import { pathExists } from "./util.js";

export const ENGINE_VERSION = readFileSync(new URL("../../../VERSION", import.meta.url), "utf8").trim();

const CONTEXT_DIR = path.join(".brain", "context");
const CACHE_DIR = path.join(".brain", "cache", "context");
const PROVIDER_CONTEXT_FILE = "provider-context.json";
const PREVIOUS_HASH_FILE = "previous-context-hash.txt";

interface CacheEnvelope {
  engineVersion: string;
  provider: ProviderName;
  inputHash: string;
  outputId: string;
  providerContext: ProviderContext;
}

export function contextOutputPath(projectRoot: string): string {
  return path.join(projectRoot, CONTEXT_DIR, PROVIDER_CONTEXT_FILE);
}

export function cachePath(projectRoot: string, hash: string): string {
  return path.join(projectRoot, CACHE_DIR, `${hash}.json`);
}

export async function readCachedProviderContext(projectRoot: string, hash: string, provider: ProviderName): Promise<ProviderContext | null> {
  const filePath = cachePath(projectRoot, hash);
  if (!(await pathExists(filePath))) {
    return null;
  }
  try {
    const envelope = JSON.parse(await fs.readFile(filePath, "utf8")) as Partial<CacheEnvelope>;
    const providerContext = envelope.providerContext;
    if (
      envelope.engineVersion !== ENGINE_VERSION ||
      envelope.provider !== provider ||
      envelope.inputHash !== hash ||
      !providerContext ||
      envelope.outputId !== providerContext.id
    ) {
      return null;
    }
    return providerContext;
  } catch {
    return null;
  }
}

async function atomicWrite(filePath: string, content: string): Promise<void> {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const tempPath = `${filePath}.${process.pid}.tmp`;
  await fs.writeFile(tempPath, content, "utf8");
  await fs.rename(tempPath, filePath);
}

export async function writeProviderContext(projectRoot: string, context: ProviderContext): Promise<string> {
  const outputPath = contextOutputPath(projectRoot);
  await fs.mkdir(path.join(projectRoot, CACHE_DIR), { recursive: true });
  const serialized = `${JSON.stringify(context, null, 2)}\n`;
  const envelope: CacheEnvelope = {
    engineVersion: ENGINE_VERSION,
    provider: context.provider,
    inputHash: context.contextId,
    outputId: context.id,
    providerContext: context
  };
  await atomicWrite(outputPath, serialized);
  await atomicWrite(cachePath(projectRoot, context.contextId), `${JSON.stringify(envelope, null, 2)}\n`);
  return outputPath;
}

export async function detectDelta(projectRoot: string, currentHash: string): Promise<DeltaResult> {
  const filePath = path.join(projectRoot, CONTEXT_DIR, PREVIOUS_HASH_FILE);
  let previousHash: string | null = null;
  if (await pathExists(filePath)) {
    const value = (await fs.readFile(filePath, "utf8")).trim();
    previousHash = value || null;
  }
  return {
    changed: previousHash !== currentHash,
    previousHash,
    currentHash
  };
}

export async function writeDelta(projectRoot: string, currentHash: string): Promise<void> {
  const filePath = path.join(projectRoot, CONTEXT_DIR, PREVIOUS_HASH_FILE);
  await atomicWrite(filePath, `${currentHash}\n`);
}
