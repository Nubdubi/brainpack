import assert from "node:assert/strict";
import test from "node:test";
import { formatOptimizationReport, optimizeKnowledgeUnits, type KnowledgeUnit } from "./index.js";

const base = {
  scope: "project",
  source: "test",
  version: "0.1.1",
  tags: [] as string[],
  dependencies: [] as string[],
  relatedUnits: [] as string[],
  providerCompatibility: {},
  createdAt: "1970-01-01T00:00:00.000Z",
  updatedAt: "1970-01-01T00:00:00.000Z",
  confidence: 1,
};

function unit(input: Partial<KnowledgeUnit> & Pick<KnowledgeUnit, "id" | "type" | "title">): KnowledgeUnit {
  return {
    ...base,
    content: `${input.title} content with detailed repeated context for token estimation.`,
    summary: `${input.title} summary.`,
    priority: 50,
    hash: `hash-${input.id}`,
    ...input,
  };
}

test("optimizer filters by intent and keeps dependencies", () => {
  const units = [
    unit({ id: "architecture", type: "architecture", title: "Architecture rule", dependencies: ["dependency"] }),
    unit({ id: "dependency", type: "dependency", title: "Shared dependency", priority: 40 }),
    unit({ id: "testing", type: "testing", title: "Testing rule" }),
  ];
  const report = optimizeKnowledgeUnits({ knowledgeUnits: units, intent: "architecture" });
  assert.deepEqual(report.selectedUnitIds, ["architecture", "dependency"]);
  assert.equal(report.originalKnowledgeUnits, 3);
  assert.equal(report.removedKnowledgeUnits, 1);
  assert.ok(report.reductionPercent >= 0);
});

test("optimizer removes duplicates and orders by priority", () => {
  const units = [
    unit({ id: "low", type: "context", title: "Duplicate context", priority: 10, hash: "same" }),
    unit({ id: "high", type: "context", title: "Duplicate context", priority: 90, hash: "same" }),
    unit({ id: "security", type: "security", title: "Security rule", priority: 80 }),
  ];
  const report = optimizeKnowledgeUnits({ knowledgeUnits: units, intent: "general" });
  assert.deepEqual(report.selectedUnitIds, ["high", "security"]);
  assert.ok(report.reasons.some((reason) => reason.reason.includes("Duplicate Optimization")));
});

test("optimizer report is deterministic", () => {
  const units = [
    unit({ id: "doc", type: "context", title: "README documentation", tags: ["documentation"] }),
    unit({ id: "ci", type: "testing", title: "CI testing", tags: ["ci"] }),
  ];
  const first = optimizeKnowledgeUnits({ knowledgeUnits: units, intent: "documentation" });
  const second = optimizeKnowledgeUnits({ knowledgeUnits: units, intent: "documentation" });
  assert.deepEqual(first, second);
  assert.ok(formatOptimizationReport(first).includes("BrainPack Optimization Report"));
});
