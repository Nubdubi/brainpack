import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type {
  BrainPackExtractorPlugin,
  DetectionItem,
  ExtractedKnowledgeUnit,
  ExtractorPluginResult,
} from "@brainpack/plugin-api";

export type PluginStatus = "Official" | "Certified" | "Community" | "Experimental" | "Deprecated";
export type RuntimeCapability = "detect" | "extract" | "document" | "validate" | "benchmark" | "analyze" | "security" | "testing";

export interface PluginManifest {
  id: string;
  name: string;
  version: string;
  status: PluginStatus;
  capabilities: RuntimeCapability[];
  languages?: string[];
  frameworks?: string[];
  platforms?: string[];
}

export interface LoadedPlugin {
  manifest: PluginManifest;
  root: string;
  priority: number;
  capabilities: RuntimeCapability[];
  plugin?: BrainPackExtractorPlugin;
  loadError?: string;
}

export interface PluginRuntimeInput {
  projectRoot: string;
  detections: DetectionItem[];
  genericKnowledgeUnits?: ExtractedKnowledgeUnit[];
  capabilities?: RuntimeCapability[];
  searchRoots?: string[];
}

export interface SkippedPlugin {
  id: string;
  reason: string;
}

export interface PluginExecutionResult {
  pluginId: string;
  priority: number;
  status: PluginStatus;
  knowledgeUnits: ExtractedKnowledgeUnit[];
  warnings: string[];
}

export interface KnowledgeMergeResult {
  genericUnits: number;
  pluginUnits: number;
  outputUnits: number;
  duplicatesRemoved: number;
  conflictsResolved: number;
}

export interface PluginRuntimeResult {
  detectedPlugins: LoadedPlugin[];
  selectedPlugins: LoadedPlugin[];
  skippedPlugins: SkippedPlugin[];
  executionOrder: string[];
  pluginResults: PluginExecutionResult[];
  pluginKnowledgeUnits: ExtractedKnowledgeUnit[];
  mergedKnowledgeUnits: ExtractedKnowledgeUnit[];
  merge: KnowledgeMergeResult;
  warnings: string[];
}

type ScoredUnit = {
  unit: ExtractedKnowledgeUnit;
  source: "generic" | "plugin";
  pluginId: string;
  priority: number;
};

const STATUS_PRIORITY: Record<PluginStatus, number> = {
  Official: 300,
  Certified: 250,
  Community: 200,
  Experimental: 100,
  Deprecated: 0,
};

const GENERIC_PRIORITY = 10;
const DEFAULT_CAPABILITIES: RuntimeCapability[] = ["extract"];
const REQUIRED_UNIT_FIELDS = [
  "id",
  "type",
  "title",
  "content",
  "summary",
  "priority",
  "scope",
  "source",
  "version",
  "tags",
  "dependencies",
  "relatedUnits",
  "providerCompatibility",
  "createdAt",
  "updatedAt",
  "confidence",
  "hash",
] as const;

function workspaceRoot(): string {
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
}

function uniqueSorted(values: string[]): string[] {
  return Array.from(new Set(values.map((value) => path.resolve(value)))).sort();
}

async function exists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function readJson(filePath: string): Promise<unknown> {
  return JSON.parse(await fs.readFile(filePath, "utf8"));
}

function normalizeCapability(value: unknown): RuntimeCapability | null {
  if (typeof value !== "string") return null;
  if (["detect", "extract", "document", "validate", "benchmark", "analyze", "security", "testing"].includes(value)) {
    return value as RuntimeCapability;
  }
  return null;
}

function normalizeManifest(value: unknown): PluginManifest | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  if (typeof record.id !== "string" || typeof record.name !== "string" || typeof record.version !== "string") return null;
  const status = typeof record.status === "string" && record.status in STATUS_PRIORITY ? record.status as PluginStatus : "Community";
  const capabilities = Array.isArray(record.capabilities)
    ? record.capabilities.map(normalizeCapability).filter((item): item is RuntimeCapability => Boolean(item))
    : [];
  return {
    id: record.id,
    name: record.name,
    version: record.version,
    status,
    capabilities: capabilities.sort(),
    languages: stringList(record.languages),
    frameworks: stringList(record.frameworks),
    platforms: stringList(record.platforms),
  };
}

function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string").sort() : [];
}

function pluginPriority(manifest: PluginManifest): number {
  return STATUS_PRIORITY[manifest.status] ?? STATUS_PRIORITY.Community;
}

async function pluginRoots(root: string): Promise<string[]> {
  const entries = await fs.readdir(root, { withFileTypes: true }).catch(() => []);
  const roots: string[] = [];
  if (await exists(path.join(root, "plugin.json"))) roots.push(root);
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const candidate = path.join(root, entry.name);
    if (await exists(path.join(candidate, "plugin.json"))) roots.push(candidate);
  }
  return roots.sort();
}

async function loadPluginModule(pluginRoot: string): Promise<BrainPackExtractorPlugin | undefined> {
  const modulePath = path.join(pluginRoot, "dist", "index.js");
  if (!(await exists(modulePath))) return undefined;
  const module = await import(pathToFileURL(modulePath).href);
  const candidate = module.default ?? module.plugin ?? module.flutterPlugin;
  if (candidate && typeof candidate === "object" && typeof candidate.extract === "function") {
    return candidate as BrainPackExtractorPlugin;
  }
  return undefined;
}

export async function discoverPlugins(projectRoot: string, options: { searchRoots?: string[] } = {}): Promise<LoadedPlugin[]> {
  const roots = uniqueSorted([
    path.join(workspaceRoot(), "packages"),
    path.join(projectRoot, "plugins"),
    path.join(projectRoot, ".brain", "plugins"),
    ...(options.searchRoots ?? []),
  ]);
  const plugins: LoadedPlugin[] = [];
  const seen = new Set<string>();

  for (const root of roots) {
    for (const pluginRoot of await pluginRoots(root)) {
      const manifestPath = path.join(pluginRoot, "plugin.json");
      let manifest: PluginManifest | null = null;
      let loadError: string | undefined;
      try {
        manifest = normalizeManifest(await readJson(manifestPath));
      } catch (error) {
        loadError = error instanceof Error ? error.message : "manifest could not be read";
      }
      if (!manifest) continue;
      if (seen.has(manifest.id)) continue;
      seen.add(manifest.id);
      let plugin: BrainPackExtractorPlugin | undefined;
      try {
        plugin = await loadPluginModule(pluginRoot);
      } catch (error) {
        loadError = error instanceof Error ? error.message : "plugin module could not be loaded";
      }
      plugins.push({
        manifest,
        root: pluginRoot,
        priority: pluginPriority(manifest),
        capabilities: manifest.capabilities,
        plugin,
        loadError,
      });
    }
  }

  return plugins.sort((a, b) => b.priority - a.priority || a.manifest.id.localeCompare(b.manifest.id));
}

function normalizedDetectionNames(detections: DetectionItem[]): Set<string> {
  const names = new Set<string>();
  for (const detection of detections) {
    names.add(normalizeName(detection.name));
    names.add(normalizeName(`${detection.kind}:${detection.name}`));
  }
  return names;
}

function normalizeName(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function matchesDetections(plugin: LoadedPlugin, detections: DetectionItem[]): boolean {
  const names = normalizedDetectionNames(detections);
  const declared = [
    plugin.manifest.id,
    ...(plugin.manifest.languages ?? []),
    ...(plugin.manifest.frameworks ?? []),
    ...(plugin.manifest.platforms ?? []),
  ].map(normalizeName);
  return declared.some((value) => names.has(value));
}

function negotiate(plugin: LoadedPlugin, requested: RuntimeCapability[]): RuntimeCapability[] {
  const declared = new Set(plugin.capabilities);
  return requested.filter((capability) => declared.has(capability)).sort();
}

export function resolvePlugins(
  plugins: LoadedPlugin[],
  detections: DetectionItem[],
  capabilities: RuntimeCapability[] = DEFAULT_CAPABILITIES,
): { selectedPlugins: LoadedPlugin[]; skippedPlugins: SkippedPlugin[] } {
  const selectedPlugins: LoadedPlugin[] = [];
  const skippedPlugins: SkippedPlugin[] = [];

  for (const plugin of plugins) {
    const negotiated = negotiate(plugin, capabilities);
    if (negotiated.length === 0) {
      skippedPlugins.push({ id: plugin.manifest.id, reason: "No requested capabilities declared." });
      continue;
    }
    if (!matchesDetections(plugin, detections)) {
      skippedPlugins.push({ id: plugin.manifest.id, reason: "No matching detector output." });
      continue;
    }
    if (capabilities.includes("extract") && (!plugin.plugin || typeof plugin.plugin.extract !== "function")) {
      skippedPlugins.push({ id: plugin.manifest.id, reason: plugin.loadError ? `Plugin module unavailable: ${plugin.loadError}` : "Plugin module unavailable." });
      continue;
    }
    selectedPlugins.push(plugin);
  }

  return {
    selectedPlugins: selectedPlugins.sort((a, b) => b.priority - a.priority || a.manifest.id.localeCompare(b.manifest.id)),
    skippedPlugins: skippedPlugins.sort((a, b) => a.id.localeCompare(b.id) || a.reason.localeCompare(b.reason)),
  };
}

function isKnowledgeUnitCompatible(unit: ExtractedKnowledgeUnit): boolean {
  const record = unit as unknown as Record<string, unknown>;
  for (const field of REQUIRED_UNIT_FIELDS) {
    if (!(field in record)) return false;
  }
  return Array.isArray(unit.tags)
    && Array.isArray(unit.dependencies)
    && Array.isArray(unit.relatedUnits)
    && typeof unit.providerCompatibility === "object"
    && typeof unit.hash === "string";
}

function unitKey(unit: ExtractedKnowledgeUnit): string {
  return unit.id || unit.hash || `${unit.type}:${unit.title}:${unit.source}`;
}

function parseVersion(version: string): number[] {
  return version.split(".").map((part) => Number.parseInt(part, 10)).map((part) => Number.isFinite(part) ? part : 0);
}

function compareVersion(a: string, b: string): number {
  const left = parseVersion(a);
  const right = parseVersion(b);
  for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
    const diff = (left[index] ?? 0) - (right[index] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

function compareUnits(a: ScoredUnit, b: ScoredUnit): number {
  return b.priority - a.priority
    || b.unit.confidence - a.unit.confidence
    || compareVersion(b.unit.version, a.unit.version)
    || a.pluginId.localeCompare(b.pluginId)
    || unitKey(a.unit).localeCompare(unitKey(b.unit));
}

export function mergeKnowledgeUnits(
  genericKnowledgeUnits: ExtractedKnowledgeUnit[],
  pluginResults: PluginExecutionResult[],
): { units: ExtractedKnowledgeUnit[]; merge: KnowledgeMergeResult; warnings: string[] } {
  const warnings: string[] = [];
  const scored: ScoredUnit[] = [];
  for (const unit of genericKnowledgeUnits) {
    if (isKnowledgeUnitCompatible(unit)) {
      scored.push({ unit, source: "generic", pluginId: "generic", priority: GENERIC_PRIORITY });
    } else {
      warnings.push(`Skipped incompatible generic Knowledge Unit: ${unit.id ?? "unknown"}`);
    }
  }
  for (const result of pluginResults) {
    for (const unit of result.knowledgeUnits) {
      if (isKnowledgeUnitCompatible(unit)) {
        scored.push({ unit, source: "plugin", pluginId: result.pluginId, priority: result.priority });
      } else {
        warnings.push(`Skipped incompatible plugin Knowledge Unit: ${result.pluginId}:${unit.id ?? "unknown"}`);
      }
    }
  }

  const byKey = new Map<string, ScoredUnit[]>();
  for (const item of scored) {
    const key = unitKey(item.unit);
    byKey.set(key, [...(byKey.get(key) ?? []), item]);
  }

  let duplicatesRemoved = 0;
  let conflictsResolved = 0;
  const winners: ScoredUnit[] = [];
  for (const entries of byKey.values()) {
    const sorted = entries.sort(compareUnits);
    winners.push(sorted[0]);
    duplicatesRemoved += sorted.length - 1;
    if (sorted.length > 1) conflictsResolved += 1;
  }

  const units = winners
    .sort((a, b) => b.priority - a.priority || b.unit.priority - a.unit.priority || unitKey(a.unit).localeCompare(unitKey(b.unit)))
    .map((item) => item.unit);
  const pluginUnits = pluginResults.reduce((sum, result) => sum + result.knowledgeUnits.length, 0);

  return {
    units,
    warnings: warnings.sort(),
    merge: {
      genericUnits: genericKnowledgeUnits.length,
      pluginUnits,
      outputUnits: units.length,
      duplicatesRemoved,
      conflictsResolved,
    },
  };
}

export async function runPluginRuntime(input: PluginRuntimeInput): Promise<PluginRuntimeResult> {
  const projectRoot = path.resolve(input.projectRoot);
  const capabilities = [...(input.capabilities ?? DEFAULT_CAPABILITIES)].sort();
  const detectedPlugins = await discoverPlugins(projectRoot, { searchRoots: input.searchRoots });
  const { selectedPlugins, skippedPlugins } = resolvePlugins(detectedPlugins, input.detections, capabilities);
  const pluginResults: PluginExecutionResult[] = [];
  const warnings: string[] = [];

  for (const plugin of selectedPlugins) {
    if (!capabilities.includes("extract") || !plugin.plugin) continue;
    let result: ExtractorPluginResult;
    try {
      result = await plugin.plugin.extract({ projectRoot, detections: input.detections });
    } catch (error) {
      warnings.push(`${plugin.manifest.id}: ${error instanceof Error ? error.message : "plugin execution failed"}`);
      continue;
    }
    pluginResults.push({
      pluginId: plugin.manifest.id,
      priority: plugin.priority,
      status: plugin.manifest.status,
      knowledgeUnits: [...result.knowledgeUnits].sort((a, b) => unitKey(a).localeCompare(unitKey(b))),
      warnings: [...result.warnings].sort(),
    });
    warnings.push(...result.warnings.map((warning: string) => `${plugin.manifest.id}: ${warning}`));
  }

  const merged = mergeKnowledgeUnits(input.genericKnowledgeUnits ?? [], pluginResults);
  return {
    detectedPlugins,
    selectedPlugins,
    skippedPlugins,
    executionOrder: selectedPlugins.map((plugin) => plugin.manifest.id),
    pluginResults,
    pluginKnowledgeUnits: pluginResults.flatMap((result) => result.knowledgeUnits),
    mergedKnowledgeUnits: merged.units,
    merge: merged.merge,
    warnings: [...warnings, ...merged.warnings].sort(),
  };
}
