import type { KnowledgeUnit, ResolveResult } from "./types.js";

export function resolveKnowledgeUnits(units: KnowledgeUnit[]): ResolveResult {
  const byId = new Map(units.map((unit) => [unit.id, unit]));
  const resolved = new Map<string, KnowledgeUnit>();
  const warnings: string[] = [];

  function include(unit: KnowledgeUnit): void {
    if (resolved.has(unit.id)) {
      return;
    }
    resolved.set(unit.id, unit);
    for (const dependencyId of unit.dependencies) {
      const dependency = byId.get(dependencyId);
      if (!dependency) {
        warnings.push(`Missing required dependency '${dependencyId}' for '${unit.id}'.`);
        continue;
      }
      include(dependency);
    }
    for (const relatedId of unit.relatedUnits) {
      const related = byId.get(relatedId);
      if (related) {
        resolved.set(related.id, related);
      }
    }
  }

  for (const unit of units) {
    include(unit);
  }

  return {
    units: Array.from(resolved.values()).sort((a, b) => a.id.localeCompare(b.id)),
    warnings: Array.from(new Set(warnings)).sort()
  };
}
