import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { BrainPackExtractorPlugin, ExtractedKnowledgeUnit, ExtractorPluginInput, ExtractorPluginResult } from "@brainpack/plugin-api";

type SignalStatus = "Detected" | "Estimated" | "NeedsReview";
type DetectionState = "Detected" | "NotDetected";
type UnitType = ExtractedKnowledgeUnit["type"];

const VERSION = "0.1.1";
const FIXED_TIMESTAMP = "1970-01-01T00:00:00.000Z";

type Signal = {
  key: string;
  title: string;
  type: UnitType;
  detection: DetectionState;
  status: SignalStatus;
  confidence: number;
  source: string;
  reason: string;
  tags: string[];
  priority?: number;
};

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const record = value as Record<string, unknown>;
  return `{${Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`).join(",")}}`;
}

function stableHash(value: unknown): string {
  return createHash("sha256").update(stableStringify(value)).digest("hex");
}

async function exists(projectRoot: string, relativePath: string): Promise<boolean> {
  try {
    await fs.access(path.join(projectRoot, relativePath));
    return true;
  } catch {
    return false;
  }
}

async function readText(projectRoot: string, relativePath: string): Promise<string> {
  try {
    return await fs.readFile(path.join(projectRoot, relativePath), "utf8");
  } catch {
    return "";
  }
}

function dependencyPresent(pubspec: string, names: string[]): boolean {
  const lower = pubspec.toLowerCase();
  return names.some((name) => new RegExp(`(^|\\n)\\s*${name.toLowerCase()}\\s*:`, "m").test(lower));
}

function tokenPresent(content: string, tokens: readonly string[]): boolean {
  return tokens.some((token) => content.includes(token));
}

function signal(input: Omit<Signal, "status" | "confidence"> & { confidence?: number }): Signal {
  if (input.detection === "Detected") {
    return { ...input, status: "Detected", confidence: input.confidence ?? 1 };
  }
  return { ...input, status: "NeedsReview", confidence: input.confidence ?? 0 };
}

function unit(input: Signal): ExtractedKnowledgeUnit {
  const content = [
    `Detection: ${input.detection}`,
    `Status: ${input.status}`,
    `Confidence: ${input.confidence}`,
    `Source: ${input.source}`,
    `Reason: ${input.reason}`,
  ].join("\n");
  const base = {
    id: `ku_flutter_${stableHash([input.key, input.source, input.detection]).slice(0, 16)}`,
    type: input.type,
    title: input.title,
    content,
    summary: `${input.title}: ${input.detection}. ${input.reason}`,
    priority: input.priority ?? (input.detection === "Detected" ? 80 : 20),
    scope: "project",
    source: input.source,
    version: VERSION,
    tags: Array.from(new Set(["flutter", ...input.tags])).sort(),
    dependencies: [],
    relatedUnits: [],
    providerCompatibility: {},
    createdAt: FIXED_TIMESTAMP,
    updatedAt: FIXED_TIMESTAMP,
    confidence: input.confidence,
  };
  return { ...base, hash: stableHash(base) };
}

function addDetectedOrMissing(
  signals: Signal[],
  input: Omit<Signal, "status" | "confidence" | "detection" | "reason"> & { detected: boolean; reasonDetected: string; reasonMissing: string }
): void {
  signals.push(signal({
    key: input.key,
    title: input.title,
    type: input.type,
    detection: input.detected ? "Detected" : "NotDetected",
    source: input.source,
    reason: input.detected ? input.reasonDetected : input.reasonMissing,
    tags: input.tags,
    priority: input.priority,
  }));
}

export async function extractFlutterKnowledge(input: ExtractorPluginInput): Promise<ExtractorPluginResult> {
  const projectRoot = path.resolve(input.projectRoot);
  const pubspec = await readText(projectRoot, "pubspec.yaml");
  const mainDart = await readText(projectRoot, "lib/main.dart");
  const analysisOptions = await readText(projectRoot, "analysis_options.yaml");
  const warnings: string[] = [];
  const signals: Signal[] = [];

  const hasPubspec = await exists(projectRoot, "pubspec.yaml");
  const hasFlutterDependency = /(^|\n)\s*flutter\s*:/m.test(pubspec.toLowerCase());
  signals.push(signal({
    key: "framework",
    title: "Flutter framework",
    type: "context",
    detection: hasPubspec && hasFlutterDependency ? "Detected" : "NotDetected",
    source: hasPubspec ? "pubspec.yaml" : "project",
    reason: hasPubspec && hasFlutterDependency ? "pubspec.yaml declares flutter." : "No explicit Flutter declaration found.",
    tags: ["framework"],
    priority: 95,
  }));
  signals.push(signal({
    key: "dart",
    title: "Dart language",
    type: "context",
    detection: hasPubspec || mainDart ? "Detected" : "NotDetected",
    source: mainDart ? "lib/main.dart" : "pubspec.yaml",
    reason: hasPubspec || mainDart ? "Dart project files are present." : "No Dart project files found.",
    tags: ["language"],
    priority: 90,
  }));
  signals.push(signal({
    key: "pub",
    title: "pub package manager",
    type: "dependency",
    detection: hasPubspec || await exists(projectRoot, "pubspec.lock") ? "Detected" : "NotDetected",
    source: hasPubspec ? "pubspec.yaml" : "pubspec.lock",
    reason: hasPubspec || await exists(projectRoot, "pubspec.lock") ? "pubspec files are present." : "No pubspec files found.",
    tags: ["package-manager"],
    priority: 85,
  }));

  for (const target of ["android", "ios", "web", "macos", "linux", "windows"]) {
    const found = await exists(projectRoot, target);
    signals.push(signal({
      key: `platform-${target}`,
      title: `Flutter platform target: ${target}`,
      type: "capability",
      detection: found ? "Detected" : "NotDetected",
      source: target,
      reason: found ? `${target}/ exists.` : `${target}/ was not found.`,
      tags: ["platform", target],
      priority: found ? 75 : 15,
    }));
  }

  addDetectedOrMissing(signals, {
    key: "entrypoint",
    title: "Flutter entrypoint",
    type: "workflow",
    detected: Boolean(mainDart),
    source: "lib/main.dart",
    reasonDetected: "lib/main.dart exists.",
    reasonMissing: "lib/main.dart was not found.",
    tags: ["entrypoint"],
    priority: 90,
  });
  addDetectedOrMissing(signals, {
    key: "main-structure",
    title: "main.dart structure",
    type: "context",
    detected: tokenPresent(mainDart, ["void main", "runApp("]),
    source: "lib/main.dart",
    reasonDetected: "main.dart contains main/runApp structure.",
    reasonMissing: "No main/runApp structure detected.",
    tags: ["main-dart"],
  });
  for (const [key, title, tokens] of [
    ["material-app", "MaterialApp usage", ["MaterialApp("]],
    ["cupertino-app", "CupertinoApp usage", ["CupertinoApp("]],
    ["stateful-widget", "StatefulWidget usage", ["StatefulWidget"]],
    ["stateless-widget", "StatelessWidget usage", ["StatelessWidget"]],
    ["setstate", "setState usage", ["setState("]],
  ] as const) {
    addDetectedOrMissing(signals, {
      key,
      title,
      type: key === "setstate" ? "workflow" : "context",
      detected: tokenPresent(mainDart, tokens),
      source: "lib/main.dart",
      reasonDetected: `${title} detected in lib/main.dart.`,
      reasonMissing: `${title} not detected.`,
      tags: ["app-structure"],
    });
  }

  const stateLibraries = [
    ["provider", "Provider", ["provider"], ["ChangeNotifierProvider", "Consumer<", "context.watch"]],
    ["riverpod", "Riverpod", ["flutter_riverpod", "hooks_riverpod", "riverpod"], ["ProviderScope", "ConsumerWidget", "WidgetRef"]],
    ["bloc", "Bloc", ["flutter_bloc", "bloc"], ["BlocProvider", "BlocBuilder", "BlocListener"]],
    ["getx", "GetX", ["get"], ["GetMaterialApp", "Get.put", "Obx("]],
    ["mobx", "MobX", ["mobx", "flutter_mobx"], ["Observer("]],
    ["flutter-hooks", "flutter_hooks", ["flutter_hooks"], ["HookWidget", "useState("]],
  ] as const;
  for (const [key, title, deps, tokens] of stateLibraries) {
    const found = dependencyPresent(pubspec, [...deps]) || tokenPresent(mainDart, tokens);
    addDetectedOrMissing(signals, {
      key: `state-${key}`,
      title: `State management: ${title}`,
      type: "workflow",
      detected: found,
      source: found && dependencyPresent(pubspec, [...deps]) ? "pubspec.yaml" : "lib/main.dart",
      reasonDetected: `${title} signal detected.`,
      reasonMissing: `NotDetected: ${title} was not found.`,
      tags: ["state-management", key],
    });
  }

  const routingSignals = [
    ["navigator", "Navigator", tokenPresent(mainDart, ["Navigator.", "Navigator("])],
    ["material-routes", "MaterialApp routes", tokenPresent(mainDart, ["routes:", "onGenerateRoute"])],
    ["go-router", "GoRouter", dependencyPresent(pubspec, ["go_router"]) || tokenPresent(mainDart, ["GoRouter("])],
    ["auto-route", "AutoRoute", dependencyPresent(pubspec, ["auto_route"]) || tokenPresent(mainDart, ["AutoRoute", "AutoRouter"])],
    ["beamer", "Beamer", dependencyPresent(pubspec, ["beamer"]) || tokenPresent(mainDart, ["Beamer"]),
    ],
  ] as const;
  for (const [key, title, found] of routingSignals) {
    addDetectedOrMissing(signals, {
      key: `routing-${key}`,
      title: `Routing: ${title}`,
      type: "workflow",
      detected: found,
      source: found && key !== "navigator" && key !== "material-routes" ? "pubspec.yaml" : "lib/main.dart",
      reasonDetected: `${title} routing signal detected.`,
      reasonMissing: `NotDetected: ${title} was not found.`,
      tags: ["routing", key],
    });
  }

  const backendSignals = [
    ["supabase", "Supabase", dependencyPresent(pubspec, ["supabase_flutter", "supabase"])],
    ["firebase", "Firebase", dependencyPresent(pubspec, ["firebase_core", "cloud_firestore", "firebase_auth"])],
    ["dio", "Dio", dependencyPresent(pubspec, ["dio"])],
    ["http", "http", dependencyPresent(pubspec, ["http"])],
    ["graphql", "GraphQL", dependencyPresent(pubspec, ["graphql_flutter", "graphql"])],
    ["rest", "REST indicators", tokenPresent(mainDart.toLowerCase(), ["rest", "api/", "https://", "http://"])],
  ] as const;
  for (const [key, title, found] of backendSignals) {
    addDetectedOrMissing(signals, {
      key: `backend-${key}`,
      title: `Backend SDK: ${title}`,
      type: "dependency",
      detected: found,
      source: key === "rest" ? "lib/main.dart" : "pubspec.yaml",
      reasonDetected: `${title} backend signal detected.`,
      reasonMissing: `NotDetected: ${title} was not found.`,
      tags: ["backend", key],
    });
  }

  addDetectedOrMissing(signals, {
    key: "testing",
    title: "Flutter testing setup",
    type: "testing",
    detected: dependencyPresent(pubspec, ["flutter_test"]) || await exists(projectRoot, "test"),
    source: dependencyPresent(pubspec, ["flutter_test"]) ? "pubspec.yaml" : "test",
    reasonDetected: "Flutter testing signal detected.",
    reasonMissing: "No Flutter testing setup detected.",
    tags: ["testing"],
  });
  addDetectedOrMissing(signals, {
    key: "linting",
    title: "Flutter linting setup",
    type: "coding_rule",
    detected: Boolean(analysisOptions) || dependencyPresent(pubspec, ["flutter_lints", "very_good_analysis"]),
    source: analysisOptions ? "analysis_options.yaml" : "pubspec.yaml",
    reasonDetected: "Linting setup detected.",
    reasonMissing: "No linting setup detected.",
    tags: ["linting"],
  });

  for (const [key, title, deps] of [
    ["build-runner", "build_runner", ["build_runner"]],
    ["freezed", "freezed", ["freezed", "freezed_annotation"]],
    ["json-serializable", "json_serializable", ["json_serializable", "json_annotation"]],
    ["retrofit", "retrofit", ["retrofit", "retrofit_generator"]],
    ["riverpod-generator", "riverpod_generator", ["riverpod_generator"]],
  ] as const) {
    const found = dependencyPresent(pubspec, [...deps]);
    addDetectedOrMissing(signals, {
      key: `codegen-${key}`,
      title: `Code generation: ${title}`,
      type: "tool",
      detected: found,
      source: "pubspec.yaml",
      reasonDetected: `${title} code generation dependency detected.`,
      reasonMissing: `NotDetected: ${title} was not found.`,
      tags: ["code-generation", key],
    });
  }

  const knowledgeUnits = signals.map(unit).sort((a, b) => a.id.localeCompare(b.id));
  return { knowledgeUnits, warnings };
}

export const flutterPlugin: BrainPackExtractorPlugin = {
  id: "flutter",
  name: "BrainPack Flutter Plugin",
  version: VERSION,
  extract: extractFlutterKnowledge,
};

export default flutterPlugin;
