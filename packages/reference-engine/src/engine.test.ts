import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { adaptProviderContext } from "./adapter.js";
import { detectDelta, readCachedProviderContext } from "./cache.js";
import { compileContext } from "./compiler.js";
import { collectKnowledge } from "./collector.js";
import { createBrainEngine } from "./engine.js";
import { normalizeKnowledgeUnits } from "./normalizer.js";
import { optimizeKnowledgeUnits } from "./optimizer.js";
import { resolveKnowledgeUnits } from "./resolver.js";
import type { EfficiencyMetrics, KnowledgeUnit } from "./types.js";

async function tempProject(): Promise<string> {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "brainpack-engine-"));
  await fs.mkdir(path.join(root, "spec", "bpp"), { recursive: true });
  await fs.mkdir(path.join(root, "docs"), { recursive: true });
  await fs.writeFile(path.join(root, "README.md"), "# Demo\n\nProject memory.", "utf8");
  await fs.writeFile(path.join(root, "docs", "architecture.md"), "# Architecture\n\nUse deterministic context.", "utf8");
  await fs.writeFile(path.join(root, "spec", "bpp", "BPP-001A.md"), "# BPP\n\nKnowledge Unit rules.", "utf8");
  return root;
}

function sampleUnits(): Partial<KnowledgeUnit>[] {
  return [
    {
      id: "decision-a",
      type: "decision",
      title: "Decision A",
      content: "Use local deterministic context.",
      priority: 80,
      dependencies: ["rule-a"],
      relatedUnits: ["memory-a"],
      source: "test",
      tags: [" decision ", "test"]
    },
    {
      id: "rule-a",
      type: "coding_rule",
      title: "Rule A",
      content: "Trim all collected content.",
      priority: 90,
      source: "test"
    },
    {
      id: "memory-a",
      type: "memory",
      title: "Memory A",
      content: "Project prefers local-first operation.",
      priority: 10,
      source: "test"
    }
  ];
}

function metrics(): EfficiencyMetrics {
  return {
    contextId: "context",
    includedUnitCount: 3,
    omittedUnitCount: 0,
    duplicateUnitCount: 0,
    estimatedTokenCount: 8,
    computedAt: "1970-01-01T00:00:00.000Z"
  };
}

test("collector reads local BrainPack project files deterministically", async () => {
  const root = await tempProject();
  const first = await collectKnowledge({ projectRoot: root, task: "test", provider: "generic" });
  const second = await collectKnowledge({ projectRoot: root, task: "test", provider: "generic" });

  assert.deepEqual(first, second);
  assert.equal(first.length, 3);
  assert.deepEqual(
    first.map((unit) => unit.source),
    ["README.md", "docs/architecture.md", "spec/bpp/BPP-001A.md"]
  );
});

test("normalizer creates stable complete Knowledge Units", () => {
  const normalized = normalizeKnowledgeUnits(sampleUnits());
  const repeated = normalizeKnowledgeUnits(sampleUnits());

  assert.deepEqual(normalized, repeated);
  assert.equal(normalized[0].id, "decision-a");
  assert.equal(normalized[0].summary, "Use local deterministic context.");
  assert.equal(normalized[0].createdAt, "1970-01-01T00:00:00.000Z");
  assert.ok(normalized[0].hash);
  assert.deepEqual(normalized[0].tags, ["decision", "test"]);
});

test("resolver includes dependencies and warns on missing required dependencies", () => {
  const normalized = normalizeKnowledgeUnits([
    ...sampleUnits(),
    {
      id: "needs-missing",
      type: "context",
      title: "Missing",
      content: "Missing dependency.",
      dependencies: ["not-found"],
      source: "test"
    }
  ]);
  const result = resolveKnowledgeUnits(normalized);

  assert.equal(result.units.length, 4);
  assert.deepEqual(result.warnings, ["Missing required dependency 'not-found' for 'needs-missing'."]);
});

test("optimizer removes exact duplicate hashes, sorts, limits, and estimates tokens", () => {
  const normalized = normalizeKnowledgeUnits([sampleUnits()[0], sampleUnits()[0], sampleUnits()[1]]);
  const result = optimizeKnowledgeUnits({
    units: normalized,
    provider: "generic",
    options: { maxUnits: 1 },
    warnings: [],
    collectedUnitCount: 3,
    normalizedUnitCount: 3
  });

  assert.equal(result.units.length, 1);
  assert.equal(result.units[0].id, "rule-a");
  assert.equal(result.metrics.duplicateUnitCount, 1);
  assert.ok(result.metrics.estimatedTokenCount > 0);
});

test("compiler produces deterministic CompiledContext groups", () => {
  const units = normalizeKnowledgeUnits(sampleUnits());
  const first = compileContext({ task: "task", projectRoot: "/tmp/project", units, metrics: metrics() });
  const second = compileContext({ task: "task", projectRoot: "/tmp/project", units, metrics: metrics() });

  assert.deepEqual(first, second);
  assert.equal(first.unitIds.length, 3);
  assert.equal(first.purpose, "task");
  assert.ok(first.id);
});

test("provider adapter supports the v0.1 providers with deterministic base format", () => {
  const units = normalizeKnowledgeUnits(sampleUnits());
  const compiled = compileContext({ task: "task", projectRoot: "/tmp/project", units, metrics: metrics() });
  const providers = ["generic", "codex", "chatgpt", "claude", "gemini", "cursor", "windsurf"] as const;

  for (const provider of providers) {
    const adapted = adaptProviderContext({ provider, compiledContext: compiled });
    assert.equal(adapted.provider, provider);
    assert.match(adapted.content, new RegExp(`Provider: ${provider}`));
    assert.deepEqual(adapted, adaptProviderContext({ provider, compiledContext: compiled }));
  }
});

test("engine run writes cache, detects delta, and reuses cached context", async () => {
  const root = await tempProject();
  const engine = createBrainEngine();

  const first = await engine.run({ projectRoot: root, task: "test", provider: "codex" });
  const cached = await readCachedProviderContext(root, first.compiledContext.id, "codex");
  const deltaAfterFirst = await detectDelta(root, first.compiledContext.id);
  const second = await engine.run({ projectRoot: root, task: "test", provider: "codex" });

  assert.equal(first.cacheHit, false);
  assert.equal(first.delta.changed, true);
  assert.ok(cached);
  assert.equal(deltaAfterFirst.changed, false);
  assert.equal(second.cacheHit, true);
  assert.equal(second.delta.changed, false);
  assert.equal(second.outputPath, path.join(root, ".brain", "context", "provider-context.json"));
});

test("engine public stage methods and run are deterministic without cache", async () => {
  const root = await tempProject();
  const engine = createBrainEngine();
  const input = {
    projectRoot: root,
    task: "test",
    provider: "generic" as const,
    knowledgeUnits: sampleUnits(),
    options: { useCache: false }
  };

  const collected = await engine.collect(input);
  const normalized = await engine.normalize({ ...input, knowledgeUnits: collected });
  const resolved = await engine.resolve({ ...input, knowledgeUnits: normalized });
  const optimized = await engine.optimize({ ...input, knowledgeUnits: resolved.units, warnings: resolved.warnings });
  const compiled = await engine.compile({ ...input, knowledgeUnits: optimized.units, metrics: optimized.metrics, warnings: optimized.warnings });
  const adapted = await engine.adapt({ ...input, compiledContext: compiled });
  const first = await engine.run(input);
  const second = await engine.run(input);

  assert.equal(collected.length, 3);
  assert.equal(normalized.length, 3);
  assert.equal(resolved.units.length, 3);
  assert.equal(optimized.units.length, 3);
  assert.equal(compiled.id, adapted.contextId);
  assert.deepEqual(first.providerContext.content, second.providerContext.content);
  assert.deepEqual(first.compiledContext.id, second.compiledContext.id);
});
