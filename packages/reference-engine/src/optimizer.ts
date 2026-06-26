import type { BrainEngineOptions, EfficiencyMetrics, KnowledgeUnit, OptimizeResult, ProviderName } from "./types.js";
import { estimateTokens } from "./util.js";

export function optimizeKnowledgeUnits(input: {
  units: KnowledgeUnit[];
  provider: ProviderName;
  options?: BrainEngineOptions;
  warnings?: string[];
  collectedUnitCount: number;
  normalizedUnitCount: number;
}): OptimizeResult {
  const warnings = [...(input.warnings ?? [])];
  const estimatedTokenCountBefore = input.units.reduce((total, unit) => total + estimateTokens(unit.content), 0);
  const byHash = new Map<string, KnowledgeUnit>();

  for (const unit of input.units) {
    if (!byHash.has(unit.hash)) {
      byHash.set(unit.hash, unit);
    }
  }

  const deduped = Array.from(byHash.values()).sort((a, b) => {
    const priority = b.priority - a.priority;
    return priority !== 0 ? priority : a.id.localeCompare(b.id);
  });

  const limited = typeof input.options?.maxUnits === "number" ? deduped.slice(0, Math.max(0, input.options.maxUnits)) : deduped;
  const estimatedTokenCount = limited.reduce((total, unit) => total + estimateTokens(unit.summary || unit.content), 0);

  const metrics: EfficiencyMetrics = {
    contextId: "",
    includedUnitCount: limited.length,
    omittedUnitCount: Math.max(0, input.units.length - limited.length),
    duplicateUnitCount: input.units.length - deduped.length,
    estimatedTokenCount,
    computedAt: ""
  };

  return {
    units: limited,
    metrics,
    warnings
  };
}
