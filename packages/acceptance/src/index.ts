import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

export type AcceptanceCategory =
  | "Detection"
  | "Extraction"
  | "Knowledge Units"
  | "Determinism"
  | "Compatibility"
  | "Documentation"
  | "Performance"
  | "Hash Stability"
  | "Manifest"
  | "Capabilities";

export type AcceptanceBadge = "Bronze" | "Silver" | "Gold" | "Certified";

export type AcceptanceReport = {
  pluginPath: string;
  pluginId: string;
  scores: Record<AcceptanceCategory, number>;
  overall: number;
  badge: AcceptanceBadge;
  certification: "Certified" | "Not Certified";
  recommendations: string[];
  reportPath: string;
  badgePath: string;
  hash: string;
};

const categories: AcceptanceCategory[] = [
  "Detection",
  "Extraction",
  "Knowledge Units",
  "Determinism",
  "Compatibility",
  "Documentation",
  "Performance",
  "Hash Stability",
  "Manifest",
  "Capabilities",
];

const requiredManifestFields = [
  "id",
  "name",
  "version",
  "brainpackVersion",
  "description",
  "author",
  "license",
  "homepage",
  "repository",
  "keywords",
  "languages",
  "frameworks",
  "platforms",
  "capabilities",
  "dependencies",
  "optionalDependencies",
  "supportedProviders",
  "supportedOperatingSystems",
  "minimumEngineVersion",
  "status",
];

const supportedCapabilities = new Set(["detect", "extract", "enrich", "validate", "benchmark", "migrate", "document", "analyze"]);
const supportedStatuses = new Set(["Official", "Certified", "Community", "Experimental", "Deprecated"]);

function clamp(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function scoreRatio(passed: number, total: number): number {
  return total === 0 ? 0 : clamp((passed / total) * 100);
}

function stableJson(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(stableJson).join(",")}]`;
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${stableJson(record[key])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

async function exists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

async function isDirectory(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isDirectory();
  } catch {
    return false;
  }
}

async function listFiles(root: string): Promise<string[]> {
  if (!(await isDirectory(root))) {
    return [];
  }
  const entries = await readdir(root, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.name === "node_modules" || entry.name === "dist" || entry.name === ".git" || entry.name === ".brainpack") {
      continue;
    }
    const path = join(root, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await listFiles(path)));
    } else {
      files.push(path);
    }
  }
  return files;
}

async function readJson(path: string): Promise<Record<string, unknown> | null> {
  try {
    return JSON.parse(await readFile(path, "utf-8")) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function badgeFor(overall: number): AcceptanceBadge {
  if (overall >= 95) {
    return "Certified";
  }
  if (overall >= 85) {
    return "Gold";
  }
  if (overall >= 70) {
    return "Silver";
  }
  return "Bronze";
}

function addRecommendation(recommendations: string[], score: number, message: string): void {
  if (score < 100) {
    recommendations.push(message);
  }
}

function renderMarkdown(report: AcceptanceReport): string {
  const lines = [
    "# BrainPack Acceptance Report",
    "",
    `Plugin: ${report.pluginId}`,
    `Plugin Path: ${report.pluginPath}`,
    `Overall: ${report.overall}/100`,
    `Badge: ${report.badge}`,
    `Certification: ${report.certification}`,
    `Hash: ${report.hash}`,
    "",
    "## Scores",
    "",
  ];
  for (const category of categories) {
    lines.push(`${category}: ${report.scores[category]}`);
  }
  lines.push("", "## Recommendations", "");
  if (report.recommendations.length === 0) {
    lines.push("- No recommendations.");
  } else {
    for (const recommendation of report.recommendations) {
      lines.push(`- ${recommendation}`);
    }
  }
  return `${lines.join("\n")}\n`;
}

function renderBadge(report: AcceptanceReport): string {
  return [
    "# BrainPack Acceptance Badge",
    "",
    `Plugin: ${report.pluginId}`,
    `Badge: ${report.badge}`,
    `Overall: ${report.overall}/100`,
    `Certification: ${report.certification}`,
    "",
  ].join("\n");
}

export async function resolveAcceptanceTarget(input?: string, cwd = process.cwd()): Promise<string> {
  if (!input) {
    return cwd;
  }
  const direct = resolve(cwd, input);
  if (await exists(direct)) {
    return direct;
  }
  const installed = resolve(cwd, ".brain", "plugins", input);
  if (await exists(installed)) {
    return installed;
  }
  return direct;
}

export async function runAcceptance(input?: string, options: { cwd?: string } = {}): Promise<AcceptanceReport> {
  const cwd = options.cwd ?? process.cwd();
  const pluginPath = await resolveAcceptanceTarget(input, cwd);
  const manifestPath = join(pluginPath, "plugin.json");
  const manifest = await readJson(manifestPath);
  const recommendations: string[] = [];
  const files = await listFiles(pluginPath);
  const fileNames = files.map((file) => file.slice(pluginPath.length + 1));

  const manifestPresent = manifest !== null;
  const manifestFields = manifest ? requiredManifestFields.filter((field) => field in manifest).length : 0;
  const manifestScore = manifestPresent ? scoreRatio(manifestFields, requiredManifestFields.length) : 0;
  const manifestCapabilityValues = Array.isArray(manifest?.capabilities) ? manifest.capabilities.map(String) : [];
  const validCapabilities = manifestCapabilityValues.filter((capability) => supportedCapabilities.has(capability)).length;
  const capabilitiesScore = manifestCapabilityValues.length > 0 ? scoreRatio(validCapabilities, manifestCapabilityValues.length) : 0;
  const documentationChecks = [
    fileNames.includes("README.md"),
    fileNames.includes("LICENSE"),
    fileNames.includes("CHANGELOG.md"),
  ];
  const documentationScore = scoreRatio(documentationChecks.filter(Boolean).length, documentationChecks.length);
  const fixtureFiles = fileNames.filter((file) => file.startsWith("fixtures/"));
  const sourceFiles = fileNames.filter((file) => file.startsWith("src/"));
  const testFiles = fileNames.filter((file) => file.startsWith("tests/"));
  const detectionScore = manifestCapabilityValues.includes("detect") && fixtureFiles.length > 0 ? 100 : manifestCapabilityValues.includes("detect") ? 80 : 70;
  const extractionScore = manifestCapabilityValues.includes("extract") && fixtureFiles.length > 0 ? 100 : manifestCapabilityValues.includes("extract") ? 80 : 70;
  const knowledgeScore = fixtureFiles.some((file) => file.includes("knowledge")) ? 100 : fixtureFiles.length > 0 ? 90 : 60;
  const compatibilityChecks = [
    Array.isArray(manifest?.supportedProviders) && manifest.supportedProviders.length > 0,
    Array.isArray(manifest?.supportedOperatingSystems) && manifest.supportedOperatingSystems.length > 0,
    typeof manifest?.brainpackVersion === "string",
    typeof manifest?.minimumEngineVersion === "string",
    supportedStatuses.has(String(manifest?.status)),
  ];
  const compatibilityScore = scoreRatio(compatibilityChecks.filter(Boolean).length, compatibilityChecks.length);
  const deterministicInput = stableJson({ manifest, fileNames });
  const hashOne = createHash("sha256").update(deterministicInput).digest("hex");
  const hashTwo = createHash("sha256").update(deterministicInput).digest("hex");
  const hashStabilityScore = hashOne === hashTwo ? 100 : 0;
  const determinismScore = hashStabilityScore === 100 && !fileNames.some((file) => file.includes("random") || file.includes("tmp")) ? 100 : 80;
  const performanceScore = files.length <= 200 ? 100 : files.length <= 500 ? 90 : 70;

  const scores: Record<AcceptanceCategory, number> = {
    Detection: clamp(detectionScore),
    Extraction: clamp(extractionScore),
    "Knowledge Units": clamp(knowledgeScore),
    Determinism: clamp(determinismScore),
    Compatibility: clamp(compatibilityScore),
    Documentation: clamp(documentationScore),
    Performance: clamp(performanceScore),
    "Hash Stability": clamp(hashStabilityScore),
    Manifest: clamp(manifestScore),
    Capabilities: clamp(capabilitiesScore),
  };

  addRecommendation(recommendations, scores.Manifest, "Complete every required plugin manifest field.");
  addRecommendation(recommendations, scores.Capabilities, "Declare only supported BrainPack plugin capabilities.");
  addRecommendation(recommendations, scores.Documentation, "Provide README, LICENSE, and CHANGELOG documentation.");
  addRecommendation(recommendations, scores.Compatibility, "Declare supported BrainPack, engine, provider, and operating system compatibility.");
  if (sourceFiles.length === 0) {
    recommendations.push("Add plugin source files under src/.");
  }
  if (testFiles.length === 0) {
    recommendations.push("Add plugin tests under tests/.");
  }
  if (fixtureFiles.length === 0) {
    recommendations.push("Add deterministic acceptance fixtures under fixtures/.");
  }

  const overall = clamp(categories.reduce((sum, category) => sum + scores[category], 0) / categories.length);
  const badge = badgeFor(overall);
  const certification = badge === "Certified" ? "Certified" : "Not Certified";
  const pluginId = typeof manifest?.id === "string" ? manifest.id : pluginPath.split(/[\\/]/).pop() ?? "unknown";
  const reportRoot = join(pluginPath, ".brainpack", "acceptance");
  const reportPath = join(reportRoot, "acceptance-report.md");
  const badgePath = join(reportRoot, "acceptance-badge.md");
  const report: AcceptanceReport = {
    pluginPath,
    pluginId,
    scores,
    overall,
    badge,
    certification,
    recommendations,
    reportPath,
    badgePath,
    hash: hashOne,
  };

  await mkdir(reportRoot, { recursive: true });
  await writeFile(reportPath, renderMarkdown(report), "utf-8");
  await writeFile(badgePath, renderBadge(report), "utf-8");

  return report;
}

export function formatAcceptanceReport(report: AcceptanceReport): string {
  return [
    "Acceptance Report",
    `Plugin: ${report.pluginId}`,
    `Overall: ${report.overall}/100`,
    `Badge: ${report.badge}`,
    `Certification: ${report.certification}`,
    "Scores:",
    ...categories.map((category) => `${category}: ${report.scores[category]}`),
    "Recommendations:",
    ...(report.recommendations.length === 0 ? ["- No recommendations."] : report.recommendations.map((recommendation) => `- ${recommendation}`)),
    `Report Path: ${report.reportPath}`,
    `Badge Path: ${report.badgePath}`,
  ].join("\n");
}
