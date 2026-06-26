import type { KnowledgeUnit } from "./types.js";
import {
  FIXED_TIMESTAMP,
  normalizeConfidence,
  normalizePriority,
  normalizeStringArray,
  normalizeTimestamp,
  normalizeType,
  stableHash,
  summarize,
  unitHashPayload
} from "./util.js";

export function normalizeKnowledgeUnits(units: Partial<KnowledgeUnit>[]): KnowledgeUnit[] {
  return units
    .map((unit, index) => {
      const content = typeof unit.content === "string" ? unit.content.trim() : "";
      const source = typeof unit.source === "string" && unit.source.trim() ? unit.source.trim() : `input:${index}`;
      const id = typeof unit.id === "string" && unit.id.trim() ? unit.id.trim() : `ku_${stableHash(source).slice(0, 16)}`;
      const createdAt = normalizeTimestamp(unit.createdAt ?? FIXED_TIMESTAMP);
      const updatedAt = normalizeTimestamp(unit.updatedAt ?? createdAt);
      const normalizedWithoutHash: Omit<KnowledgeUnit, "hash"> = {
        id,
        type: normalizeType(unit.type),
        title: typeof unit.title === "string" && unit.title.trim() ? unit.title.trim() : id,
        content,
        summary: summarize(content, unit.summary),
        priority: normalizePriority(unit.priority),
        scope: typeof unit.scope === "string" && unit.scope.trim() ? unit.scope.trim() : "project",
        source,
        version: typeof unit.version === "string" && unit.version.trim() ? unit.version.trim() : "1",
        tags: normalizeStringArray(unit.tags),
        dependencies: normalizeStringArray(unit.dependencies),
        relatedUnits: normalizeStringArray(unit.relatedUnits),
        providerCompatibility:
          unit.providerCompatibility && typeof unit.providerCompatibility === "object" && !Array.isArray(unit.providerCompatibility)
            ? unit.providerCompatibility
            : {},
        createdAt,
        updatedAt,
        confidence: normalizeConfidence(unit.confidence)
      };
      return {
        ...normalizedWithoutHash,
        hash: stableHash(unitHashPayload(normalizedWithoutHash))
      };
    })
    .sort((a, b) => a.id.localeCompare(b.id));
}
