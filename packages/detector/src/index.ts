import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

export type DetectionStatus = "Detected" | "Estimated" | "NeedsReview";
export type DetectionKind = "Programming language" | "Framework" | "Database" | "Cloud" | "CI" | "Automation" | "Platform" | "Package Manager" | "Build Tool";

export interface DetectionItem {
  kind: DetectionKind;
  name: string;
  status: DetectionStatus;
  confidence: number;
  source: string;
  reason: string;
}

export interface DetectionResult {
  projectRoot: string;
  detections: DetectionItem[];
  warnings: string[];
  hash: string;
  debug: DetectionDebugInfo;
}

export interface DetectionDebugInfo {
  currentWorkingDirectory: string;
  resolvedProjectRoot: string;
  filesScanned: string[];
  filesIgnored: string[];
  detectionRulesTriggered: string[];
  detectorVersion: string;
  knowledgeUnitsGenerated: number;
}

export const DETECTOR_VERSION = "0.1.1";

const SUPPORTED_ROOT_ENTRIES = new Set([
  "package.json",
  "pnpm-lock.yaml",
  "yarn.lock",
  "package-lock.json",
  "pubspec.yaml",
  "go.mod",
  "Cargo.toml",
  "pom.xml",
  "build.gradle",
  "requirements.txt",
  "pyproject.toml",
  "platformio.ini",
  "composer.json",
  "CMakeLists.txt",
  "Makefile",
  "Dockerfile",
  "docker-compose.yml",
  "README.md",
  "project.godot",
  "ProjectSettings.asset"
]);

const IGNORED_ROOT_ENTRIES = new Set(["node_modules", ".git", ".brain", "dist", "coverage"]);

async function exists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function readJson(filePath: string): Promise<Record<string, unknown> | null> {
  try {
    return JSON.parse(await fs.readFile(filePath, "utf8")) as Record<string, unknown>;
  } catch {
    return null;
  }
}

async function readTextIfExists(filePath: string): Promise<string> {
  try {
    return await fs.readFile(filePath, "utf8");
  } catch {
    return "";
  }
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const record = value as Record<string, unknown>;
  return `{${Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`).join(",")}}`;
}

function stableHash(value: unknown): string {
  return createHash("sha256").update(stableStringify(value)).digest("hex");
}

function add(items: DetectionItem[], item: DetectionItem): void {
  const key = `${item.kind}:${item.name}:${item.source}`;
  if (!items.some((existing) => `${existing.kind}:${existing.name}:${existing.source}` === key)) {
    items.push(item);
  }
}

function depsOf(packageJson: Record<string, unknown> | null): Record<string, string> {
  const deps: Record<string, string> = {};
  for (const key of ["dependencies", "devDependencies", "peerDependencies"]) {
    const value = packageJson?.[key];
    if (value && typeof value === "object" && !Array.isArray(value)) {
      Object.assign(deps, value);
    }
  }
  return deps;
}

export async function detectProject(projectRoot: string): Promise<DetectionResult> {
  const root = path.resolve(projectRoot);
  const detections: DetectionItem[] = [];
  const warnings: string[] = [];
  const rootEntries = (await fs.readdir(root).catch(() => [])).sort();
  const filesScanned = rootEntries.filter((name) => SUPPORTED_ROOT_ENTRIES.has(name) || name.endsWith(".sln") || name.endsWith(".csproj") || name.endsWith(".xcodeproj"));
  if (await exists(path.join(root, ".github", "workflows"))) filesScanned.push(".github/workflows");
  const filesIgnored = rootEntries.filter((name) => !filesScanned.includes(name) && !IGNORED_ROOT_ENTRIES.has(name));
  const packageJsonPath = path.join(root, "package.json");
  const packageJson = await readJson(packageJsonPath);
  const deps = depsOf(packageJson);

  if (packageJson) {
    add(detections, { kind: "Programming language", name: "JavaScript", status: "Detected", confidence: 90, source: "package.json", reason: "package.json exists" });
    if ("typescript" in deps || await exists(path.join(root, "tsconfig.json"))) {
      add(detections, { kind: "Programming language", name: "TypeScript", status: "Detected", confidence: 100, source: "package.json", reason: "typescript dependency or tsconfig.json found" });
    }
    for (const [dep, framework] of [["react", "React"], ["next", "Next.js"], ["vue", "Vue"], ["@angular/core", "Angular"], ["svelte", "Svelte"], ["express", "Node.js"]] as const) {
      if (dep in deps) add(detections, { kind: "Framework", name: framework, status: "Detected", confidence: 100, source: "package.json", reason: `${dep} dependency found` });
    }
    for (const [dep, database] of [["@supabase/supabase-js", "Supabase"], ["firebase", "Firebase"], ["mongodb", "MongoDB"], ["redis", "Redis"], ["pg", "PostgreSQL"], ["mysql2", "MySQL"], ["sqlite3", "SQLite"]] as const) {
      if (dep in deps) add(detections, { kind: "Database", name: database, status: "Detected", confidence: 100, source: "package.json", reason: `${dep} dependency found` });
    }
    for (const [dep, automation] of [["@playwright/test", "Playwright"], ["playwright", "Playwright"], ["selenium-webdriver", "Selenium"], ["puppeteer", "Puppeteer"]] as const) {
      if (dep in deps) add(detections, { kind: "Automation", name: automation, status: "Detected", confidence: 100, source: "package.json", reason: `${dep} dependency found` });
    }
  }

  for (const [file, manager] of [["pnpm-lock.yaml", "pnpm"], ["yarn.lock", "Yarn"], ["package-lock.json", "npm"]] as const) {
    if (await exists(path.join(root, file))) add(detections, { kind: "Package Manager", name: manager, status: "Detected", confidence: 100, source: file, reason: `${file} exists` });
  }
  if (await exists(path.join(root, "pubspec.yaml"))) {
    add(detections, { kind: "Programming language", name: "Dart", status: "Detected", confidence: 100, source: "pubspec.yaml", reason: "pubspec.yaml exists" });
    const pubspec = await readTextIfExists(path.join(root, "pubspec.yaml"));
    if (pubspec.includes("flutter:")) add(detections, { kind: "Framework", name: "Flutter", status: "Detected", confidence: 100, source: "pubspec.yaml", reason: "flutter section found" });
  }
  if (await exists(path.join(root, "go.mod"))) add(detections, { kind: "Programming language", name: "Go", status: "Detected", confidence: 100, source: "go.mod", reason: "go.mod exists" });
  if (await exists(path.join(root, "Cargo.toml"))) add(detections, { kind: "Programming language", name: "Rust", status: "Detected", confidence: 100, source: "Cargo.toml", reason: "Cargo.toml exists" });
  if (await exists(path.join(root, "pom.xml"))) add(detections, { kind: "Programming language", name: "Java", status: "Detected", confidence: 95, source: "pom.xml", reason: "pom.xml exists" });
  if (await exists(path.join(root, "build.gradle"))) {
    const gradle = await readTextIfExists(path.join(root, "build.gradle"));
    add(detections, { kind: "Build Tool", name: "Gradle", status: "Detected", confidence: 100, source: "build.gradle", reason: "build.gradle exists" });
    if (gradle.toLowerCase().includes("kotlin")) add(detections, { kind: "Programming language", name: "Kotlin", status: "Detected", confidence: 100, source: "build.gradle", reason: "kotlin plugin found" });
    if (gradle.toLowerCase().includes("spring")) add(detections, { kind: "Framework", name: "Spring", status: "Detected", confidence: 100, source: "build.gradle", reason: "spring plugin found" });
  }
  if (await exists(path.join(root, "requirements.txt")) || await exists(path.join(root, "pyproject.toml"))) add(detections, { kind: "Programming language", name: "Python", status: "Detected", confidence: 100, source: "requirements.txt/pyproject.toml", reason: "Python dependency file exists" });
  if ((await readTextIfExists(path.join(root, "requirements.txt"))).includes("fastapi")) add(detections, { kind: "Framework", name: "FastAPI", status: "Detected", confidence: 100, source: "requirements.txt", reason: "fastapi dependency found" });
  if ((await readTextIfExists(path.join(root, "requirements.txt"))).includes("django")) add(detections, { kind: "Framework", name: "Django", status: "Detected", confidence: 100, source: "requirements.txt", reason: "django dependency found" });
  if (await exists(path.join(root, "platformio.ini"))) {
    const platformio = await readTextIfExists(path.join(root, "platformio.ini"));
    add(detections, { kind: "Platform", name: "PlatformIO", status: "Detected", confidence: 100, source: "platformio.ini", reason: "platformio.ini exists" });
    if (platformio.toLowerCase().includes("arduino")) add(detections, { kind: "Platform", name: "Arduino", status: "Detected", confidence: 100, source: "platformio.ini", reason: "arduino framework found" });
  }
  if (await exists(path.join(root, "composer.json"))) add(detections, { kind: "Programming language", name: "PHP", status: "Detected", confidence: 100, source: "composer.json", reason: "composer.json exists" });
  if ((await readTextIfExists(path.join(root, "composer.json"))).includes("laravel")) add(detections, { kind: "Framework", name: "Laravel", status: "Detected", confidence: 100, source: "composer.json", reason: "laravel dependency found" });
  if ((await fs.readdir(root).catch(() => [])).some((name) => name.endsWith(".sln") || name.endsWith(".csproj"))) add(detections, { kind: "Programming language", name: "C#", status: "Detected", confidence: 100, source: "*.sln/*.csproj", reason: "solution or project file exists" });
  if ((await fs.readdir(root).catch(() => [])).some((name) => name.endsWith(".xcodeproj"))) add(detections, { kind: "Programming language", name: "Objective-C", status: "Estimated", confidence: 70, source: "*.xcodeproj", reason: "Xcode project exists" });
  if (await exists(path.join(root, "CMakeLists.txt"))) {
    add(detections, { kind: "Build Tool", name: "CMake", status: "Detected", confidence: 100, source: "CMakeLists.txt", reason: "CMakeLists.txt exists" });
    add(detections, { kind: "Programming language", name: "C++", status: "Estimated", confidence: 80, source: "CMakeLists.txt", reason: "CMake project found" });
  }
  if (await exists(path.join(root, "Makefile"))) {
    add(detections, { kind: "Build Tool", name: "Make", status: "Detected", confidence: 100, source: "Makefile", reason: "Makefile exists" });
    add(detections, { kind: "Programming language", name: "C", status: "Estimated", confidence: 70, source: "Makefile", reason: "Makefile project found" });
  }
  if (await exists(path.join(root, "project.godot"))) add(detections, { kind: "Framework", name: "Godot", status: "Detected", confidence: 100, source: "project.godot", reason: "project.godot exists" });
  if (await exists(path.join(root, "ProjectSettings.asset"))) add(detections, { kind: "Framework", name: "Unity", status: "Detected", confidence: 100, source: "ProjectSettings.asset", reason: "Unity ProjectSettings asset exists" });
  if (await exists(path.join(root, "Dockerfile")) || await exists(path.join(root, "docker-compose.yml"))) add(detections, { kind: "Platform", name: "Docker", status: "Detected", confidence: 100, source: "Dockerfile/docker-compose.yml", reason: "Docker file exists" });
  if (await exists(path.join(root, ".github", "workflows"))) add(detections, { kind: "CI", name: "GitHub Actions", status: "Detected", confidence: 100, source: ".github/workflows", reason: "workflow directory exists" });
  if (await exists(path.join(root, "README.md"))) add(detections, { kind: "Platform", name: "README", status: "Detected", confidence: 100, source: "README.md", reason: "README.md exists" });

  const sorted = detections.sort((a, b) => `${a.kind}:${a.name}:${a.source}`.localeCompare(`${b.kind}:${b.name}:${b.source}`));
  if (sorted.length === 0) {
    warnings.push("No supported project detected.");
  }
  const debug: DetectionDebugInfo = {
    currentWorkingDirectory: process.cwd(),
    resolvedProjectRoot: root,
    filesScanned: Array.from(new Set(filesScanned)).sort(),
    filesIgnored: filesIgnored.sort(),
    detectionRulesTriggered: sorted.map((item) => `${item.kind}:${item.name}:${item.source}`).sort(),
    detectorVersion: DETECTOR_VERSION,
    knowledgeUnitsGenerated: 0
  };
  return { projectRoot: root, detections: sorted, warnings, hash: stableHash({ detections: sorted, warnings }), debug };
}
