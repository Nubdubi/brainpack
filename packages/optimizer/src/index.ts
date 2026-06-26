export type OptimizationIntent =
  | "bug_fix"
  | "feature"
  | "refactor"
  | "architecture"
  | "testing"
  | "documentation"
  | "security"
  | "performance"
  | "deployment"
  | "general";

export interface KnowledgeUnit {
  id: string;
  type: string;
  title: string;
  content: string;
  summary: string;
  priority: number;
  scope: string;
  source: string;
  version: string;
  tags: string[];
  dependencies: string[];
  relatedUnits: string[];
  providerCompatibility: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  confidence: number;
  hash: string;
}

export interface OptimizeInput {
  knowledgeUnits: KnowledgeUnit[];
  intent?: OptimizationIntent;
  capabilities?: string[];
  provider?: string;
  maxUnits?: number;
}

export interface OptimizationReason {
  id: string;
  action: "selected" | "removed";
  reason: string;
}

export interface OptimizationReport {
  intent: OptimizationIntent;
  provider: string;
  originalKnowledgeUnits: number;
  selectedKnowledgeUnits: number;
  removedKnowledgeUnits: number;
  estimatedTokensBefore: number;
  estimatedTokensAfter: number;
  reductionPercent: number;
  selectedUnitIds: string[];
  removedUnitIds: string[];
  reasons: OptimizationReason[];
  providerContext: string;
}

const INTENT_KEYWORDS: Record<OptimizationIntent, string[]> = {
  bug_fix: ["bug", "error", "test", "testing", "workflow", "dependency", "security"],
  feature: ["capability", "workflow", "business", "dependency", "provider", "context"],
  refactor: ["architecture", "coding", "coding_rule", "dependency", "workflow"],
  architecture: ["architecture", "decision", "dependency", "provider", "workflow"],
  testing: ["testing", "test", "ci", "workflow", "quality"],
  documentation: ["documentation", "readme", "prompt", "context", "workflow"],
  security: ["security", "auth", "authentication", "rls", "secret", "provider"],
  performance: ["performance", "cache", "dependency", "workflow", "context"],
  deployment: ["deployment", "docker", "container", "ci", "cd", "github-actions", "workflow"],
  general: [],
};

function stableText(unit: KnowledgeUnit): string {
  return [
    unit.id,
    unit.type,
    unit.title,
    unit.content,
    unit.summary,
    unit.source,
    ...unit.tags,
  ].join(" ").toLowerCase();
}

function matchesKeywords(unit: KnowledgeUnit, keywords: string[]): boolean {
  if (keywords.length === 0) return true;
  const text = stableText(unit);
  return keywords.some((keyword) => text.includes(keyword.toLowerCase()));
}

function matchesCapabilities(unit: KnowledgeUnit, capabilities: string[]): boolean {
  if (capabilities.length === 0) return true;
  const text = stableText(unit);
  return capabilities.some((capability) => text.includes(capability.toLowerCase()));
}

function unitKey(unit: KnowledgeUnit): string {
  return unit.hash || unit.id;
}

function estimateTokens(text: string): number {
  const words = text.replace(/\s+/g, " ").trim();
  return words ? Math.ceil(words.split(" ").length * 1.3) : 0;
}

function estimateUnitTokens(unit: KnowledgeUnit, compressed = false): number {
  const content = compressed ? `${unit.title}\n${unit.summary}` : `${unit.title}\n${unit.summary}\n${unit.content}`;
  return estimateTokens(content);
}

function uniqueByDuplicateKey(units: KnowledgeUnit[], reasons: OptimizationReason[]): KnowledgeUnit[] {
  const winners = new Map<string, KnowledgeUnit>();
  for (const unit of units) {
    const key = unitKey(unit);
    const existing = winners.get(key);
    if (!existing) {
      winners.set(key, unit);
      continue;
    }
    const winner = comparePriority(unit, existing) < 0 ? unit : existing;
    const removed = winner === unit ? existing : unit;
    winners.set(key, winner);
    reasons.push({ id: removed.id, action: "removed", reason: "Duplicate Optimization removed duplicate Knowledge Unit." });
  }
  return Array.from(winners.values());
}

function comparePriority(a: KnowledgeUnit, b: KnowledgeUnit): number {
  return b.priority - a.priority
    || b.confidence - a.confidence
    || a.id.localeCompare(b.id);
}

function resolveDependencies(selected: KnowledgeUnit[], all: KnowledgeUnit[], reasons: OptimizationReason[]): KnowledgeUnit[] {
  const byId = new Map(all.map((unit) => [unit.id, unit]));
  const output = new Map(selected.map((unit) => [unit.id, unit]));
  const queue = [...selected];
  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) continue;
    for (const dependencyId of current.dependencies ?? []) {
      const dependency = byId.get(dependencyId);
      if (dependency && !output.has(dependency.id)) {
        output.set(dependency.id, dependency);
        queue.push(dependency);
        reasons.push({ id: dependency.id, action: "selected", reason: `Dependency Optimization selected dependency for ${current.id}.` });
      }
    }
  }
  return Array.from(output.values());
}

function providerAdapt(units: KnowledgeUnit[], provider: string): string {
  const lines = [`Provider: ${provider}`, "Optimized Knowledge Units:"];
  for (const unit of units) {
    lines.push(`- ${unit.title}: ${unit.summary}`);
  }
  return `${lines.join("\n")}\n`;
}

export function optimizeKnowledgeUnits(input: OptimizeInput): OptimizationReport {
  const intent = input.intent ?? "general";
  const provider = input.provider ?? "generic";
  const capabilities = [...(input.capabilities ?? [])].sort();
  const all = [...input.knowledgeUnits].sort((a, b) => a.id.localeCompare(b.id));
  const reasons: OptimizationReason[] = [];
  const intentKeywords = INTENT_KEYWORDS[intent];

  const intentSelected = all.filter((unit) => matchesKeywords(unit, intentKeywords));
  const intentRemoved = all.filter((unit) => !intentSelected.some((selected) => selected.id === unit.id));
  for (const unit of intentSelected) reasons.push({ id: unit.id, action: "selected", reason: `Intent Optimization matched ${intent}.` });
  for (const unit of intentRemoved) reasons.push({ id: unit.id, action: "removed", reason: `Intent Optimization excluded ${intent}.` });

  const capabilitySelected = intentSelected.filter((unit) => matchesCapabilities(unit, capabilities));
  const capabilityRemoved = intentSelected.filter((unit) => !capabilitySelected.some((selected) => selected.id === unit.id));
  for (const unit of capabilityRemoved) reasons.push({ id: unit.id, action: "removed", reason: "Capability Optimization excluded unmatched capability." });

  const dependencySelected = resolveDependencies(capabilitySelected, all, reasons);
  const duplicateOptimized = uniqueByDuplicateKey(dependencySelected, reasons);
  const priorityOrdered = duplicateOptimized.sort(comparePriority);
  const limited = typeof input.maxUnits === "number" ? priorityOrdered.slice(0, input.maxUnits) : priorityOrdered;
  for (const unit of priorityOrdered.slice(limited.length)) {
    reasons.push({ id: unit.id, action: "removed", reason: "Priority Optimization removed unit beyond maxUnits." });
  }

  const selectedIds = new Set(limited.map((unit) => unit.id));
  const removed = all.filter((unit) => !selectedIds.has(unit.id));
  const estimatedTokensBefore = all.reduce((sum, unit) => sum + estimateUnitTokens(unit, false), 0);
  const estimatedTokensAfter = limited.reduce((sum, unit) => sum + estimateUnitTokens(unit, true), 0);
  const reductionPercent = estimatedTokensBefore === 0
    ? 0
    : Math.max(0, Math.round(((estimatedTokensBefore - estimatedTokensAfter) / estimatedTokensBefore) * 100));

  for (const unit of limited) {
    reasons.push({ id: unit.id, action: "selected", reason: "Compression kept title and summary for Context Compression." });
  }

  return {
    intent,
    provider,
    originalKnowledgeUnits: all.length,
    selectedKnowledgeUnits: limited.length,
    removedKnowledgeUnits: removed.length,
    estimatedTokensBefore,
    estimatedTokensAfter,
    reductionPercent,
    selectedUnitIds: limited.map((unit) => unit.id),
    removedUnitIds: removed.map((unit) => unit.id).sort(),
    reasons: reasons.sort((a, b) => a.id.localeCompare(b.id) || a.action.localeCompare(b.action) || a.reason.localeCompare(b.reason)),
    providerContext: providerAdapt(limited, provider),
  };
}

export function formatOptimizationReport(report: OptimizationReport): string {
  return [
    "BrainPack Optimization Report",
    `Intent: ${report.intent}`,
    `Provider: ${report.provider}`,
    `Original Knowledge Units: ${report.originalKnowledgeUnits}`,
    `Selected Knowledge Units: ${report.selectedKnowledgeUnits}`,
    `Removed Knowledge Units: ${report.removedKnowledgeUnits}`,
    `Estimated Tokens Before: ${report.estimatedTokensBefore}`,
    `Estimated Tokens After: ${report.estimatedTokensAfter}`,
    `Reduction %: ${report.reductionPercent}`,
    "Selected Units:",
    ...(report.selectedUnitIds.length ? report.selectedUnitIds.map((id) => `- ${id}`) : ["- none"]),
    "Removed Units:",
    ...(report.removedUnitIds.length ? report.removedUnitIds.map((id) => `- ${id}`) : ["- none"]),
    "Reasons:",
    ...(report.reasons.length ? report.reasons.map((item) => `- ${item.id}: ${item.action}: ${item.reason}`) : ["- none"]),
  ].join("\n");
}
