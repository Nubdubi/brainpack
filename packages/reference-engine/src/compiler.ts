import type { CompiledContext, EfficiencyMetrics, KnowledgeUnit } from "./types.js";
import { FIXED_TIMESTAMP, stableHash } from "./util.js";

function createdAtFor(units: KnowledgeUnit[]): string {
  const timestamps = units.map((unit) => unit.updatedAt).filter(Boolean).sort();
  return timestamps.at(-1) ?? FIXED_TIMESTAMP;
}

export function compileContext(input: {
  task: string;
  projectRoot: string;
  units: KnowledgeUnit[];
  metrics: EfficiencyMetrics;
  warnings?: string[];
}): CompiledContext {
  const units = [...input.units].sort((a, b) => {
    const priority = b.priority - a.priority;
    return priority !== 0 ? priority : a.id.localeCompare(b.id);
  });
  const createdAt = createdAtFor(units);
  const content = [
    `Purpose: ${input.task}`,
    "",
    "Knowledge Units:",
    ...units.map((unit) => `- [${unit.type}] ${unit.title}: ${unit.summary}`)
  ].join("\n");
  const contextWithoutHash = {
    projectId: input.projectRoot,
    unitIds: units.map((unit) => unit.id),
    purpose: input.task,
    content,
    metrics: input.metrics,
    createdAt
  };
  const id = stableHash(contextWithoutHash);

  return {
    id,
    ...contextWithoutHash,
    metrics: {
      ...input.metrics,
      contextId: id,
      computedAt: createdAt
    }
  };
}
