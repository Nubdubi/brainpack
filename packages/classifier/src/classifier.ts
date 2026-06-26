import type { ClassifiedKnowledge, ClassificationResult, KnowledgeCategory, KnowledgeUnit } from "./types.js";

type Rule = {
  category: KnowledgeCategory;
  subCategory?: string;
  reason: string;
  any: string[];
  source?: string[];
  types?: string[];
  tags?: string[];
};

const CATEGORY_BY_TYPE: Partial<Record<string, KnowledgeCategory>> = {
  architecture: "Architecture",
  decision: "Decision",
  memory: "Memory",
  workflow: "Workflow",
  dependency: "Dependency",
  security: "Security",
  testing: "Testing",
  plugin: "Plugin",
  tool: "Tool",
};

const RULES: Rule[] = [
  { category: "Language", subCategory: "Dart", reason: "Knowledge Unit explicitly names Dart.", any: ["dart language"], tags: ["dart", "language"] },
  { category: "Language", subCategory: "JavaScript", reason: "Knowledge Unit explicitly names JavaScript.", any: ["programming language: javascript", "javascript"], tags: ["javascript"] },
  { category: "Language", subCategory: "TypeScript", reason: "Knowledge Unit explicitly names TypeScript.", any: ["programming language: typescript", "typescript"], tags: ["typescript"] },
  { category: "Language", subCategory: "Go", reason: "Knowledge Unit explicitly names Go.", any: ["programming language: go"], tags: ["go"] },
  { category: "Language", subCategory: "Python", reason: "Knowledge Unit explicitly names Python.", any: ["programming language: python"], tags: ["python"] },

  { category: "Framework", subCategory: "Flutter", reason: "Knowledge Unit explicitly names Flutter framework.", any: ["flutter framework", "framework: flutter"], tags: ["flutter", "framework"] },
  { category: "Framework", subCategory: "React", reason: "Knowledge Unit explicitly names React framework.", any: ["framework: react"], tags: ["react"] },
  { category: "Framework", subCategory: "Next.js", reason: "Knowledge Unit explicitly names Next.js framework.", any: ["framework: next.js", "next.js"], tags: ["next-js"] },
  { category: "Framework", subCategory: "FastAPI", reason: "Knowledge Unit explicitly names FastAPI framework.", any: ["framework: fastapi", "fastapi"], tags: ["fastapi"] },

  { category: "State Management", subCategory: "Riverpod", reason: "Knowledge Unit explicitly names Riverpod state management.", any: ["state management: riverpod", "riverpod"], tags: ["state-management", "riverpod"] },
  { category: "State Management", subCategory: "Provider", reason: "Knowledge Unit explicitly names Provider state management.", any: ["state management: provider"], tags: ["state-management", "provider"] },
  { category: "State Management", subCategory: "Bloc", reason: "Knowledge Unit explicitly names Bloc state management.", any: ["state management: bloc"], tags: ["state-management", "bloc"] },
  { category: "State Management", subCategory: "GetX", reason: "Knowledge Unit explicitly names GetX state management.", any: ["state management: getx"], tags: ["state-management", "getx"] },
  { category: "State Management", subCategory: "MobX", reason: "Knowledge Unit explicitly names MobX state management.", any: ["state management: mobx"], tags: ["state-management", "mobx"] },
  { category: "State Management", subCategory: "setState", reason: "Knowledge Unit explicitly names setState usage.", any: ["setstate usage", "setstate"], tags: ["setstate"] },

  { category: "Routing", subCategory: "GoRouter", reason: "Knowledge Unit explicitly names GoRouter.", any: ["gorouter"], tags: ["go-router"] },
  { category: "Routing", subCategory: "AutoRoute", reason: "Knowledge Unit explicitly names AutoRoute.", any: ["autoroute", "auto route"], tags: ["auto-route"] },
  { category: "Routing", subCategory: "Navigator", reason: "Knowledge Unit explicitly names Navigator routing.", any: ["navigator"], tags: ["navigator"] },
  { category: "Routing", subCategory: "Beamer", reason: "Knowledge Unit explicitly names Beamer.", any: ["beamer"], tags: ["beamer"] },

  { category: "Backend", subCategory: "Supabase", reason: "Knowledge Unit explicitly names Supabase backend.", any: ["supabase backend"], tags: ["supabase", "backend"] },
  { category: "Backend", subCategory: "Firebase", reason: "Knowledge Unit explicitly names Firebase.", any: ["firebase"], tags: ["firebase"] },
  { category: "Database", subCategory: "Supabase", reason: "Knowledge Unit explicitly names Supabase database.", any: ["supabase database"], tags: ["supabase", "database"] },
  { category: "Database", subCategory: "Firestore", reason: "Knowledge Unit explicitly names Firestore.", any: ["firestore"], tags: ["firestore"] },
  { category: "Authentication", subCategory: "Supabase", reason: "Knowledge Unit explicitly names Supabase authentication.", any: ["supabase authentication"], tags: ["supabase", "authentication"] },
  { category: "Authentication", subCategory: "Firebase", reason: "Knowledge Unit explicitly names Firebase authentication.", any: ["firebase authentication"], tags: ["firebase", "authentication"] },
  { category: "Storage", subCategory: "Supabase", reason: "Knowledge Unit explicitly names Supabase storage.", any: ["supabase storage"], tags: ["supabase", "storage"] },
  { category: "Realtime", subCategory: "Supabase", reason: "Knowledge Unit explicitly names Supabase realtime.", any: ["supabase realtime"], tags: ["supabase", "realtime"] },

  { category: "API", subCategory: "OpenAPI", reason: "Knowledge Unit explicitly names OpenAPI.", any: ["openapi", "swagger"], tags: ["openapi"] },
  { category: "CI/CD", subCategory: "GitHub Actions", reason: "Knowledge Unit explicitly names GitHub Actions CI/CD.", any: ["github actions ci", "github actions cd", "github actions workflows"], tags: ["github-actions", "ci"] },
  { category: "Containerization", subCategory: "Docker", reason: "Knowledge Unit explicitly names Docker.", any: ["docker", "container"], tags: ["docker"] },
  { category: "Deployment", reason: "Knowledge Unit explicitly names deploy or release workflow.", any: ["deploy", "release"], tags: ["deploy", "release"] },
  { category: "Build", reason: "Knowledge Unit explicitly names build tooling.", any: ["build tool", "github actions build"], tags: ["build"] },
  { category: "Code Generation", subCategory: "build_runner", reason: "Knowledge Unit explicitly names build_runner.", any: ["build_runner"], tags: ["build-runner"] },
  { category: "Testing", subCategory: "flutter_test", reason: "Knowledge Unit explicitly names flutter_test.", any: ["flutter_test"], tags: ["flutter-test"] },
  { category: "Testing", subCategory: "vitest", reason: "Knowledge Unit explicitly names vitest.", any: ["vitest"], tags: ["vitest"] },

  { category: "Package Manager", subCategory: "pub", reason: "Knowledge Unit explicitly names pub package manager.", any: ["pub package manager"], source: ["pubspec.yaml", "pubspec.lock"], tags: ["package-manager"] },
  { category: "Package Manager", subCategory: "pnpm", reason: "Knowledge Unit explicitly names pnpm package manager.", any: ["package manager: pnpm"], tags: ["pnpm"] },
  { category: "Configuration", reason: "Knowledge Unit is a configuration or dependency file.", any: ["analysis_options.yaml", "pubspec.yaml", "package.json", "go.mod", "pyproject.toml"], source: ["analysis_options.yaml", "pubspec.yaml", "package.json", "go.mod", "pyproject.toml"] },
  { category: "Documentation", subCategory: "README", reason: "Knowledge Unit source is README.md.", any: ["readme.md"], source: ["README.md"] },
  { category: "Project", reason: "Knowledge Unit describes project directory structure.", any: ["directory structure"], source: ["directory"] },
];

function text(unit: KnowledgeUnit): string {
  return [
    unit.id,
    unit.type,
    unit.title,
    unit.summary,
    unit.content,
    unit.source,
    ...(unit.tags ?? []),
  ].join(" ").toLowerCase();
}

function hasToken(haystack: string, token: string): boolean {
  const normalized = token.toLowerCase();
  if (normalized.length <= 3) {
    return new RegExp(`(^|[^a-z0-9])${normalized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`).test(haystack);
  }
  return haystack.includes(normalized);
}

function hasAllTags(unit: KnowledgeUnit, tags: string[] | undefined): boolean {
  if (!tags || tags.length === 0) return false;
  const actual = new Set((unit.tags ?? []).map((tag) => tag.toLowerCase()));
  return tags.every((tag) => actual.has(tag.toLowerCase()));
}

function matchesRule(unit: KnowledgeUnit, rule: Rule): boolean {
  const haystack = text(unit);
  if (rule.source?.some((source) => unit.source === source)) return true;
  if (rule.types?.includes(unit.type)) return true;
  if (hasAllTags(unit, rule.tags)) return true;
  return rule.any.some((token) => hasToken(haystack, token));
}

function fallback(unit: KnowledgeUnit): Pick<ClassifiedKnowledge, "category" | "subCategory" | "reason"> {
  const category = CATEGORY_BY_TYPE[unit.type];
  if (category) {
    return { category, subCategory: null, reason: `Knowledge Unit type ${unit.type} maps to ${category}.` };
  }
  return { category: "Other", subCategory: null, reason: "No deterministic classification rule matched." };
}

function detectedState(unit: KnowledgeUnit): "Detected" | "NotDetected" | "Unknown" {
  const content = unit.content.toLowerCase();
  if (content.includes("detection: detected") || content.includes("status: detected")) return "Detected";
  if (content.includes("detection: notdetected")) return "NotDetected";
  return "Unknown";
}

export function classifyKnowledgeUnit(unit: KnowledgeUnit): ClassifiedKnowledge {
  const rule = RULES.find((candidate) => matchesRule(unit, candidate));
  const classification = rule
    ? { category: rule.category, subCategory: rule.subCategory ?? null, reason: rule.reason }
    : fallback(unit);
  const state = detectedState(unit);
  return {
    knowledgeUnit: unit,
    category: classification.category,
    subCategory: classification.subCategory,
    reason: state === "NotDetected" ? `${classification.reason} Existing Knowledge Unit is NotDetected.` : classification.reason,
    confidence: Number.isFinite(unit.confidence) ? unit.confidence : 0,
  };
}

export function classifyKnowledgeUnits(units: KnowledgeUnit[]): ClassificationResult {
  const classifiedKnowledge = [...units]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map(classifyKnowledgeUnit)
    .sort((a, b) => a.knowledgeUnit.id.localeCompare(b.knowledgeUnit.id));
  const categories: Record<string, number> = {};
  let detected = 0;
  let notDetected = 0;
  for (const item of classifiedKnowledge) {
    categories[item.category] = (categories[item.category] ?? 0) + 1;
    const state = detectedState(item.knowledgeUnit);
    if (state === "Detected") detected += 1;
    if (state === "NotDetected") notDetected += 1;
  }
  return {
    classifiedKnowledge,
    summary: {
      total: classifiedKnowledge.length,
      categories: Object.fromEntries(Object.entries(categories).sort(([a], [b]) => a.localeCompare(b))),
      detected,
      notDetected,
      other: categories.Other ?? 0,
    },
  };
}

export function formatClassificationSummary(result: ClassificationResult): string {
  const lines = [
    "Knowledge Classification",
    `Total: ${result.summary.total}`,
    `Detected: ${result.summary.detected}`,
    `NotDetected: ${result.summary.notDetected}`,
    `Other: ${result.summary.other}`,
    "Categories:",
  ];
  for (const [category, count] of Object.entries(result.summary.categories)) {
    lines.push(`- ${category}: ${count}`);
  }
  return lines.join("\n");
}
