import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import type { DetectionItem, ExtractedKnowledgeUnit } from "@brainpack/plugin-api";
import { discoverPlugins, mergeKnowledgeUnits, resolvePlugins, runPluginRuntime, type PluginRuntimeInput } from "./index.js";

const FIXED_TIMESTAMP = "1970-01-01T00:00:00.000Z";

function ku(id: string, overrides: Partial<ExtractedKnowledgeUnit> = {}): ExtractedKnowledgeUnit {
  return {
    id,
    type: "context",
    title: id,
    content: id,
    summary: id,
    priority: 50,
    scope: "project",
    source: "test",
    version: "0.1.1",
    tags: [],
    dependencies: [],
    relatedUnits: [],
    providerCompatibility: {},
    createdAt: FIXED_TIMESTAMP,
    updatedAt: FIXED_TIMESTAMP,
    confidence: 0.5,
    hash: `hash-${id}`,
    ...overrides,
  };
}

async function fixturePlugin(root: string, id: string, manifest: Record<string, unknown>, units: ExtractedKnowledgeUnit[]): Promise<string> {
  const pluginRoot = path.join(root, id);
  await mkdir(path.join(pluginRoot, "dist"), { recursive: true });
  await writeFile(path.join(pluginRoot, "plugin.json"), `${JSON.stringify({ id, name: id, version: "0.1.1", status: "Community", capabilities: ["extract"], ...manifest }, null, 2)}\n`, "utf8");
  await writeFile(path.join(pluginRoot, "dist", "index.js"), [
    "export default {",
    `  id: ${JSON.stringify(id)},`,
    `  name: ${JSON.stringify(id)},`,
    "  version: '0.1.1',",
    "  extract() {",
    `    return { knowledgeUnits: ${JSON.stringify(units)}, warnings: [] };`,
    "  }",
    "};",
    "",
  ].join("\n"), "utf8");
  return pluginRoot;
}

async function withTemp<T>(callback: (root: string) => Promise<T>): Promise<T> {
  const root = await mkdtemp(path.join(tmpdir(), "brainpack-plugin-runtime-"));
  try {
    return await callback(root);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

const fixtureDetection: DetectionItem[] = [
  {
    kind: "Framework",
    name: "Fixture",
    status: "Detected",
    confidence: 100,
    source: "pubspec.yaml",
    reason: "fixture",
  },
];

test("discovers local plugins from search roots", async () => {
  await withTemp(async (root) => {
    await fixturePlugin(root, "plugin-flutter", { id: "flutter", status: "Official", frameworks: ["flutter"] }, [ku("plugin")]);
    const plugins = await discoverPlugins(root, { searchRoots: [root] });
    assert.equal(plugins.some((plugin) => plugin.manifest.id === "flutter"), true);
  });
});

test("selects plugins by detector output and requested capabilities", async () => {
  await withTemp(async (root) => {
    await fixturePlugin(root, "plugin-fixture", { id: "fixture", status: "Official", frameworks: ["fixture"], capabilities: ["extract", "document"] }, [ku("plugin")]);
    await fixturePlugin(root, "plugin-go", { id: "go", status: "Official", languages: ["go"], capabilities: ["extract"] }, [ku("go")]);
    const plugins = await discoverPlugins(root, { searchRoots: [root] });
    const resolved = resolvePlugins(plugins, fixtureDetection, ["extract"]);
    assert.deepEqual(resolved.selectedPlugins.map((plugin) => plugin.manifest.id), ["fixture"]);
    assert.equal(resolved.skippedPlugins.some((plugin) => plugin.id === "go" && plugin.reason === "No matching detector output."), true);
  });
});

test("runs selected plugins and merges with deterministic priority", async () => {
  await withTemp(async (root) => {
    await fixturePlugin(root, "plugin-fixture", { id: "fixture", status: "Official", frameworks: ["fixture"] }, [
      ku("shared", { confidence: 1, priority: 90, content: "plugin" }),
      ku("plugin-only", { priority: 80 }),
    ]);
    const result = await runPluginRuntime({
      projectRoot: root,
      detections: fixtureDetection,
      genericKnowledgeUnits: [ku("shared", { confidence: 0.2, content: "generic" }), ku("generic-only")],
      capabilities: ["extract"],
      searchRoots: [root],
    });
    assert.deepEqual(result.executionOrder, ["fixture"]);
    assert.deepEqual(result.mergedKnowledgeUnits.map((unit) => unit.id), ["shared", "plugin-only", "generic-only"]);
    assert.equal(result.mergedKnowledgeUnits.find((unit) => unit.id === "shared")?.content, "plugin");
    assert.equal(result.merge.duplicatesRemoved, 1);
    assert.equal(result.merge.conflictsResolved, 1);
  });
});

test("merge resolver uses confidence, version, then deterministic ordering", () => {
  const result = mergeKnowledgeUnits([ku("same", { version: "0.1.0", confidence: 0.1 })], [
    { pluginId: "community", priority: 200, status: "Community", knowledgeUnits: [ku("same", { version: "0.1.1", confidence: 0.8, content: "community" })], warnings: [] },
    { pluginId: "official", priority: 300, status: "Official", knowledgeUnits: [ku("same", { version: "0.1.0", confidence: 0.1, content: "official" })], warnings: [] },
  ]);
  assert.equal(result.units.length, 1);
  assert.equal(result.units[0].content, "official");
});

test("same input produces same runtime output", async () => {
  await withTemp(async (root) => {
    await fixturePlugin(root, "plugin-fixture", { id: "fixture", status: "Official", frameworks: ["fixture"] }, [ku("plugin")]);
    const input: PluginRuntimeInput = {
      projectRoot: root,
      detections: fixtureDetection,
      genericKnowledgeUnits: [ku("generic")],
      capabilities: ["extract"],
      searchRoots: [root],
    };
    const first = await runPluginRuntime(input);
    const second = await runPluginRuntime(input);
    assert.deepEqual(first.mergedKnowledgeUnits, second.mergedKnowledgeUnits);
    assert.deepEqual(first.merge, second.merge);
    assert.deepEqual(first.executionOrder, second.executionOrder);
  });
});
