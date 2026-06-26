export type ProfileName =
  | "default"
  | "balanced"
  | "codex"
  | "claude"
  | "gpt"
  | "gemini"
  | "cursor"
  | "windsurf"
  | "aider"
  | "continue"
  | "openhands";

export type CompressionStrategy = "summary" | "balanced" | "compact" | "expanded";
export type ProfileOrdering = "priority" | "dependency" | "workflow" | "section";

export interface BrainPackProfile {
  id: ProfileName;
  name: string;
  description: string;
  priorityKnowledgeTypes: string[];
  preferredContextSections: string[];
  optimizationWeights: Record<string, number>;
  compressionStrategy: CompressionStrategy;
  ordering: ProfileOrdering;
  excludedKnowledgeTypes: string[];
  maximumContextBudget: {
    estimatedTokens: number;
    maxUnits: number;
  };
}

export interface ProfileKnowledgeUnit {
  id: string;
  type: string;
  title?: string;
  summary?: string;
  content?: string;
  priority?: number;
  confidence?: number;
  dependencies?: string[];
  tags?: string[];
}

export interface ProfileApplication {
  profile: BrainPackProfile;
  units: ProfileKnowledgeUnit[];
  removedUnitIds: string[];
  reasons: string[];
}

const BASE_WEIGHTS = {
  architecture: 1,
  coding_rule: 1,
  business_rule: 1,
  decision: 1,
  memory: 1,
  workflow: 1,
  capability: 1,
  provider: 1,
  dependency: 1,
  security: 1,
  testing: 1,
  prompt: 1,
  context: 1,
  intent: 1,
  tool: 1,
  plugin: 1,
};

const PROFILES: Record<ProfileName, BrainPackProfile> = {
  default: {
    id: "default",
    name: "Default",
    description: "Stable default profile using balanced BrainPack context preferences.",
    priorityKnowledgeTypes: ["architecture", "decision", "coding_rule", "workflow", "dependency", "testing", "security", "context"],
    preferredContextSections: ["Project", "Architecture", "Rules", "Decisions", "Workflows", "Dependencies", "Testing", "Security"],
    optimizationWeights: { ...BASE_WEIGHTS, architecture: 3, decision: 3, coding_rule: 2, workflow: 2 },
    compressionStrategy: "balanced",
    ordering: "priority",
    excludedKnowledgeTypes: [],
    maximumContextBudget: { estimatedTokens: 12000, maxUnits: 80 },
  },
  balanced: {
    id: "balanced",
    name: "Balanced",
    description: "General-purpose profile for broad project understanding with moderate compression.",
    priorityKnowledgeTypes: ["architecture", "decision", "coding_rule", "business_rule", "workflow", "dependency", "testing", "security"],
    preferredContextSections: ["Architecture", "Business Rules", "Coding Rules", "Decisions", "Workflows", "Dependencies", "Testing"],
    optimizationWeights: { ...BASE_WEIGHTS, architecture: 3, decision: 3, coding_rule: 3, business_rule: 2, workflow: 2 },
    compressionStrategy: "balanced",
    ordering: "priority",
    excludedKnowledgeTypes: [],
    maximumContextBudget: { estimatedTokens: 12000, maxUnits: 80 },
  },
  codex: {
    id: "codex",
    name: "Codex",
    description: "Coding-agent profile prioritizing implementation rules, architecture, tests, and workflows.",
    priorityKnowledgeTypes: ["coding_rule", "architecture", "testing", "workflow", "dependency", "security", "decision", "tool"],
    preferredContextSections: ["Coding Rules", "Architecture", "Testing", "Workflows", "Dependencies", "Tools", "Security"],
    optimizationWeights: { ...BASE_WEIGHTS, coding_rule: 4, architecture: 3, testing: 3, workflow: 3, dependency: 2, tool: 2 },
    compressionStrategy: "compact",
    ordering: "dependency",
    excludedKnowledgeTypes: ["memory"],
    maximumContextBudget: { estimatedTokens: 10000, maxUnits: 70 },
  },
  claude: {
    id: "claude",
    name: "Claude",
    description: "Review-oriented profile emphasizing architecture, decisions, context, and security.",
    priorityKnowledgeTypes: ["architecture", "decision", "context", "business_rule", "security", "workflow", "coding_rule", "testing"],
    preferredContextSections: ["Architecture", "Decisions", "Context", "Business Rules", "Security", "Workflows"],
    optimizationWeights: { ...BASE_WEIGHTS, architecture: 4, decision: 4, context: 3, business_rule: 3, security: 2 },
    compressionStrategy: "balanced",
    ordering: "section",
    excludedKnowledgeTypes: [],
    maximumContextBudget: { estimatedTokens: 14000, maxUnits: 90 },
  },
  gpt: {
    id: "gpt",
    name: "GPT",
    description: "General assistant profile balancing architecture, rules, workflows, and capabilities.",
    priorityKnowledgeTypes: ["architecture", "coding_rule", "workflow", "capability", "decision", "dependency", "context"],
    preferredContextSections: ["Architecture", "Rules", "Workflows", "Capabilities", "Decisions", "Dependencies"],
    optimizationWeights: { ...BASE_WEIGHTS, architecture: 3, coding_rule: 3, workflow: 3, capability: 2, decision: 2 },
    compressionStrategy: "balanced",
    ordering: "priority",
    excludedKnowledgeTypes: [],
    maximumContextBudget: { estimatedTokens: 12000, maxUnits: 80 },
  },
  gemini: {
    id: "gemini",
    name: "Gemini",
    description: "Broad-context profile favoring architecture, dependencies, workflows, and documentation context.",
    priorityKnowledgeTypes: ["architecture", "dependency", "workflow", "context", "decision", "capability", "testing"],
    preferredContextSections: ["Architecture", "Dependencies", "Workflows", "Context", "Decisions", "Testing"],
    optimizationWeights: { ...BASE_WEIGHTS, architecture: 3, dependency: 3, workflow: 3, context: 2, decision: 2 },
    compressionStrategy: "expanded",
    ordering: "section",
    excludedKnowledgeTypes: [],
    maximumContextBudget: { estimatedTokens: 16000, maxUnits: 100 },
  },
  cursor: {
    id: "cursor",
    name: "Cursor",
    description: "Editor-assistant profile focused on coding rules, dependencies, tools, and tests.",
    priorityKnowledgeTypes: ["coding_rule", "dependency", "tool", "testing", "architecture", "workflow", "decision"],
    preferredContextSections: ["Coding Rules", "Dependencies", "Tools", "Testing", "Architecture"],
    optimizationWeights: { ...BASE_WEIGHTS, coding_rule: 4, dependency: 3, tool: 3, testing: 3, architecture: 2 },
    compressionStrategy: "compact",
    ordering: "priority",
    excludedKnowledgeTypes: ["memory"],
    maximumContextBudget: { estimatedTokens: 9000, maxUnits: 65 },
  },
  windsurf: {
    id: "windsurf",
    name: "Windsurf",
    description: "Agentic-editor profile emphasizing workflows, capabilities, rules, and dependencies.",
    priorityKnowledgeTypes: ["workflow", "capability", "coding_rule", "dependency", "architecture", "testing", "tool"],
    preferredContextSections: ["Workflows", "Capabilities", "Coding Rules", "Dependencies", "Testing"],
    optimizationWeights: { ...BASE_WEIGHTS, workflow: 4, capability: 3, coding_rule: 3, dependency: 3, tool: 2 },
    compressionStrategy: "compact",
    ordering: "workflow",
    excludedKnowledgeTypes: ["memory"],
    maximumContextBudget: { estimatedTokens: 9000, maxUnits: 65 },
  },
  aider: {
    id: "aider",
    name: "Aider",
    description: "Patch-focused profile prioritizing coding rules, tests, dependencies, and concise architecture.",
    priorityKnowledgeTypes: ["coding_rule", "testing", "dependency", "architecture", "decision", "security"],
    preferredContextSections: ["Coding Rules", "Testing", "Dependencies", "Architecture", "Security"],
    optimizationWeights: { ...BASE_WEIGHTS, coding_rule: 4, testing: 4, dependency: 3, architecture: 2, decision: 2 },
    compressionStrategy: "compact",
    ordering: "dependency",
    excludedKnowledgeTypes: ["memory", "prompt"],
    maximumContextBudget: { estimatedTokens: 8000, maxUnits: 55 },
  },
  continue: {
    id: "continue",
    name: "Continue",
    description: "IDE workflow profile balancing implementation rules, tools, workflows, and project context.",
    priorityKnowledgeTypes: ["coding_rule", "tool", "workflow", "architecture", "dependency", "context", "testing"],
    preferredContextSections: ["Coding Rules", "Tools", "Workflows", "Architecture", "Context", "Testing"],
    optimizationWeights: { ...BASE_WEIGHTS, coding_rule: 4, tool: 3, workflow: 3, architecture: 2, context: 2 },
    compressionStrategy: "balanced",
    ordering: "priority",
    excludedKnowledgeTypes: [],
    maximumContextBudget: { estimatedTokens: 10000, maxUnits: 70 },
  },
  openhands: {
    id: "openhands",
    name: "OpenHands",
    description: "Autonomous-workflow profile emphasizing workflows, dependencies, tools, testing, and deployment.",
    priorityKnowledgeTypes: ["workflow", "dependency", "tool", "testing", "capability", "architecture", "security"],
    preferredContextSections: ["Workflows", "Dependencies", "Tools", "Testing", "Deployment", "Security"],
    optimizationWeights: { ...BASE_WEIGHTS, workflow: 4, dependency: 3, tool: 3, testing: 3, security: 2 },
    compressionStrategy: "balanced",
    ordering: "workflow",
    excludedKnowledgeTypes: ["memory"],
    maximumContextBudget: { estimatedTokens: 11000, maxUnits: 75 },
  },
};

export function listProfiles(): BrainPackProfile[] {
  return Object.values(PROFILES).sort((a, b) => a.id.localeCompare(b.id));
}

export function getProfile(name: string | undefined): BrainPackProfile {
  const normalized = (name ?? "default").toLowerCase() as ProfileName;
  const profile = PROFILES[normalized];
  if (!profile) {
    throw new Error(`Unknown BrainPack profile: ${name}`);
  }
  return profile;
}

function typeRank(profile: BrainPackProfile, unit: ProfileKnowledgeUnit): number {
  const index = profile.priorityKnowledgeTypes.indexOf(unit.type);
  return index === -1 ? profile.priorityKnowledgeTypes.length : index;
}

function sectionRank(profile: BrainPackProfile, unit: ProfileKnowledgeUnit): number {
  const text = `${unit.type} ${unit.title ?? ""} ${unit.summary ?? ""} ${(unit.tags ?? []).join(" ")}`.toLowerCase();
  const index = profile.preferredContextSections.findIndex((section) => text.includes(section.toLowerCase()));
  return index === -1 ? profile.preferredContextSections.length : index;
}

function dependencyRank(unit: ProfileKnowledgeUnit): number {
  return (unit.dependencies ?? []).length > 0 ? 0 : 1;
}

function workflowRank(unit: ProfileKnowledgeUnit): number {
  return unit.type === "workflow" ? 0 : 1;
}

function compareProfileUnits(profile: BrainPackProfile, a: ProfileKnowledgeUnit, b: ProfileKnowledgeUnit): number {
  const profileOrder = profile.ordering === "section"
    ? sectionRank(profile, a) - sectionRank(profile, b)
    : profile.ordering === "dependency"
      ? dependencyRank(a) - dependencyRank(b)
      : profile.ordering === "workflow"
        ? workflowRank(a) - workflowRank(b)
        : 0;
  return profileOrder
    || typeRank(profile, a) - typeRank(profile, b)
    || (b.priority ?? 0) - (a.priority ?? 0)
    || (b.confidence ?? 0) - (a.confidence ?? 0)
    || a.id.localeCompare(b.id);
}

export function applyProfilePreferences(units: ProfileKnowledgeUnit[], profileInput: string | BrainPackProfile): ProfileApplication {
  const profile = typeof profileInput === "string" ? getProfile(profileInput) : profileInput;
  const excluded = new Set(profile.excludedKnowledgeTypes);
  const reasons: string[] = [];
  const removedUnitIds: string[] = [];
  const filtered = [...units]
    .sort((a, b) => a.id.localeCompare(b.id))
    .filter((unit) => {
      if (!excluded.has(unit.type)) return true;
      removedUnitIds.push(unit.id);
      reasons.push(`${unit.id}: removed by profile excludedKnowledgeTypes (${unit.type}).`);
      return false;
    })
    .sort((a, b) => compareProfileUnits(profile, a, b));
  const limited = filtered.slice(0, profile.maximumContextBudget.maxUnits);
  for (const unit of filtered.slice(limited.length)) {
    removedUnitIds.push(unit.id);
    reasons.push(`${unit.id}: removed by profile maximumContextBudget.maxUnits.`);
  }
  return {
    profile,
    units: limited,
    removedUnitIds: removedUnitIds.sort(),
    reasons: reasons.sort(),
  };
}

export function formatProfile(profile: BrainPackProfile): string {
  return [
    `BrainPack Profile: ${profile.id}`,
    `Name: ${profile.name}`,
    `Description: ${profile.description}`,
    `Priority Knowledge Types: ${profile.priorityKnowledgeTypes.join(", ")}`,
    `Preferred Context Sections: ${profile.preferredContextSections.join(", ")}`,
    `Compression Strategy: ${profile.compressionStrategy}`,
    `Ordering: ${profile.ordering}`,
    `Excluded Knowledge Types: ${profile.excludedKnowledgeTypes.length ? profile.excludedKnowledgeTypes.join(", ") : "none"}`,
    `Maximum Context Budget: ${profile.maximumContextBudget.estimatedTokens} estimated tokens, ${profile.maximumContextBudget.maxUnits} units`,
  ].join("\n");
}
