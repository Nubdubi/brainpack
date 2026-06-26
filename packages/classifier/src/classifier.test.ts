import assert from "node:assert/strict";
import test from "node:test";
import { classifyKnowledgeUnits, classifyKnowledgeUnit } from "./index.js";
import type { KnowledgeUnit } from "./types.js";

function unit(input: Partial<KnowledgeUnit> & Pick<KnowledgeUnit, "id" | "title">): KnowledgeUnit {
  return {
    id: input.id,
    type: input.type ?? "context",
    title: input.title,
    content: input.content ?? "Detection: Detected\nStatus: Detected",
    summary: input.summary ?? input.title,
    priority: input.priority ?? 80,
    scope: "project",
    source: input.source ?? "project",
    version: "0.1.1",
    tags: input.tags ?? [],
    dependencies: [],
    relatedUnits: [],
    providerCompatibility: {},
    createdAt: "1970-01-01T00:00:00.000Z",
    updatedAt: "1970-01-01T00:00:00.000Z",
    confidence: input.confidence ?? 1,
    hash: input.hash ?? input.id,
  };
}

test("classifies canonical categories and subcategories deterministically", () => {
  const result = classifyKnowledgeUnits([
    unit({ id: "riverpod", title: "State management: Riverpod", tags: ["state-management", "riverpod"] }),
    unit({ id: "supabase", title: "Supabase backend", tags: ["supabase", "backend"] }),
    unit({ id: "readme", title: "README.md", source: "README.md" }),
  ]);
  assert.deepEqual(result.classifiedKnowledge.map((item) => [item.category, item.subCategory]), [
    ["Documentation", "README"],
    ["State Management", "Riverpod"],
    ["Backend", "Supabase"],
  ]);
});

test("does not classify unrelated items as CI/CD or technology", () => {
  const readme = classifyKnowledgeUnit(unit({ id: "readme", title: "README.md", source: "README.md", content: "# Project\n" }));
  const pubspec = classifyKnowledgeUnit(unit({ id: "pubspec", title: "pubspec.yaml", source: "pubspec.yaml", content: "name: app\n" }));
  const riverpod = classifyKnowledgeUnit(unit({ id: "riverpod", title: "State management: Riverpod", tags: ["state-management", "riverpod"] }));
  assert.equal(readme.category, "Documentation");
  assert.equal(pubspec.category, "Package Manager");
  assert.notEqual(readme.category, "Framework");
  assert.notEqual(riverpod.category, "CI/CD");
});

test("unknown Knowledge Units become Other", () => {
  const result = classifyKnowledgeUnit(unit({ id: "unknown", title: "Unmatched note", type: "context", content: "Existing note." }));
  assert.equal(result.category, "Other");
  assert.equal(result.subCategory, null);
});
