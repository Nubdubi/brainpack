import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { cachePath, readCachedProviderContext } from "./cache.js";
import { createBrainEngine, validateEngineResult, validateKnowledgeUnits } from "./index.js";
import { normalizeKnowledgeUnits } from "./normalizer.js";
import { optimizeKnowledgeUnits } from "./optimizer.js";
import type { BrainEngineInput, KnowledgeUnit } from "./types.js";

const repoRoot = path.resolve(process.cwd(), "../..");
const fixturesRoot = path.join(repoRoot, "tests", "fixtures");

async function copyFixture(name: string): Promise<string> {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), `brainpack-${name}-`));
  await fs.cp(path.join(fixturesRoot, name), root, { recursive: true });
  return root;
}

function directInput(projectRoot: string, units: Partial<KnowledgeUnit>[]): BrainEngineInput {
  return {
    projectRoot,
    task: "hardening",
    provider: "generic",
    knowledgeUnits: units,
    options: { useCache: false }
  };
}

test("schema validation accepts engine outputs against existing BPS schemas", async () => {
  const projectRoot = await copyFixture("minimal-project");
  const result = await createBrainEngine().run({ projectRoot, task: "schema", provider: "generic", options: { useCache: false } });
  const validation = await validateEngineResult(result, repoRoot);

  assert.equal(validation.valid, true);
  assert.deepEqual(validation.errors, []);
});

test("determinism: same input produces same hash, provider context, metrics, ordering, and cache output", async () => {
  const projectRoot = await copyFixture("provider-context");
  const engine = createBrainEngine();
  const first = await engine.run({ projectRoot, task: "determinism", provider: "codex" });
  const second = await engine.run({ projectRoot, task: "determinism", provider: "codex" });
  const cached = await readCachedProviderContext(projectRoot, first.compiledContext.id, "codex");

  assert.equal(first.compiledContext.id, second.compiledContext.id);
  assert.equal(first.providerContext.content, second.providerContext.content);
  assert.deepEqual(
    first.compiledContext.unitIds,
    second.compiledContext.unitIds
  );
  assert.deepEqual(first.metrics, second.metrics);
  assert.ok(cached);
  assert.equal(cached.contextId, first.compiledContext.id);
});

test("empty project and missing .brain directory do not crash and produce valid output", async () => {
  const projectRoot = await copyFixture("empty-project");
  const result = await createBrainEngine().run({ projectRoot, task: "empty", provider: "generic", options: { useCache: false } });
  const validation = await validateEngineResult(result, repoRoot);

  assert.equal(result.collectedUnitCount, 0);
  assert.equal(result.metrics.includedUnitCount, 0);
  assert.equal(result.metrics.estimatedTokenCount, 0);
  assert.equal(validation.valid, true);
});

test("missing README does not crash collection", async () => {
  const projectRoot = await fs.mkdtemp(path.join(os.tmpdir(), "brainpack-no-readme-"));
  await fs.mkdir(path.join(projectRoot, "docs"), { recursive: true });
  await fs.writeFile(path.join(projectRoot, "docs", "note.md"), "# Note\n\nLocal note.", "utf8");

  const result = await createBrainEngine().run({ projectRoot, task: "missing readme", provider: "generic", options: { useCache: false } });

  assert.equal(result.collectedUnitCount, 1);
  assert.equal(result.warnings.length, 0);
});

test("duplicate knowledge fixture has stable output and direct duplicate hashes are removed", async () => {
  const projectRoot = await copyFixture("duplicate-knowledge");
  const fixtureResult = await createBrainEngine().run({ projectRoot, task: "duplicates", provider: "generic", options: { useCache: false } });
  const duplicateUnits = normalizeKnowledgeUnits([
    { id: "dup", title: "Dup", content: "same", source: "same", type: "context" },
    { id: "dup", title: "Dup", content: "same", source: "same", type: "context" }
  ]);
  const duplicateResult = optimizeKnowledgeUnits({
    units: duplicateUnits,
    provider: "generic",
    collectedUnitCount: duplicateUnits.length,
    normalizedUnitCount: duplicateUnits.length
  });

  assert.equal(fixtureResult.collectedUnitCount, 2);
  assert.equal(duplicateResult.metrics.duplicateUnitCount, 1);
});

test("invalid Knowledge Unit type falls back safely and still validates", async () => {
  const projectRoot = await copyFixture("minimal-project");
  const units = normalizeKnowledgeUnits([
    {
      id: "invalid-type",
      type: "not-real" as never,
      title: "Invalid Type",
      content: "Invalid type should normalize.",
      source: "test"
    }
  ]);
  const validation = await validateKnowledgeUnits(units, repoRoot);

  assert.equal(units[0].type, "context");
  assert.equal(validation.valid, true);
});

test("missing dependency returns deterministic warning and valid output", async () => {
  const projectRoot = await copyFixture("missing-dependencies");
  const result = await createBrainEngine().run(
    directInput(projectRoot, [
      {
        id: "needs-missing",
        type: "context",
        title: "Needs Missing",
        content: "This unit requires a missing dependency.",
        source: "test",
        dependencies: ["missing-required"]
      }
    ])
  );

  assert.deepEqual(result.warnings, ["Missing required dependency 'missing-required' for 'needs-missing'."]);
  assert.equal((await validateEngineResult(result, repoRoot)).valid, true);
});

test("unsupported provider falls back to generic with deterministic warning", async () => {
  const projectRoot = await copyFixture("minimal-project");
  const result = await createBrainEngine().run({ projectRoot, task: "provider", provider: "unknown-provider", options: { useCache: false } });

  assert.equal(result.provider, "generic");
  assert.deepEqual(result.warnings, ["Unsupported provider 'unknown-provider' normalized to 'generic'."]);
});

test("corrupted cache file is ignored and never crashes", async () => {
  const projectRoot = await copyFixture("minimal-project");
  const engine = createBrainEngine();
  const input: BrainEngineInput = {
    projectRoot,
    task: "corrupt cache",
    provider: "generic",
    options: { useCache: false }
  };
  const baseline = await engine.run(input);
  await fs.mkdir(path.dirname(cachePath(projectRoot, baseline.compiledContext.id)), { recursive: true });
  await fs.writeFile(cachePath(projectRoot, baseline.compiledContext.id), "{not-json", "utf8");

  const result = await engine.run({ ...input, options: { useCache: true } });

  assert.equal(result.cacheHit, false);
  assert.equal(result.compiledContext.id, baseline.compiledContext.id);
});
