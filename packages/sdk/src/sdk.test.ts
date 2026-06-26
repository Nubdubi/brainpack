import assert from "node:assert/strict";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { acceptance, context, detect, extract, plugin, release, validate, version } from "./index.js";

test("SDK exports the stable public API", async () => {
  assert.equal(typeof detect, "function");
  assert.equal(typeof extract, "function");
  assert.equal(typeof context, "function");
  assert.equal(typeof acceptance, "function");
  assert.equal(typeof validate, "function");
  assert.equal(typeof release, "function");
  assert.equal(typeof plugin, "function");
  assert.equal(typeof version, "function");
});

test("SDK emits deterministic events and progress for detect and extract", async () => {
  const root = await mkdtemp(join(tmpdir(), "brainpack-sdk-"));
  await writeFile(join(root, "package.json"), "{\"dependencies\":{\"react\":\"latest\"}}\n");
  const events: string[] = [];
  const stages: string[] = [];

  const detection = await detect({
    projectRoot: root,
    onEvent: (event) => events.push(event.name),
    onProgress: (progress) => stages.push(progress.stage),
  });
  await extract({
    projectRoot: root,
    onEvent: (event) => events.push(event.name),
    onProgress: (progress) => stages.push(progress.stage),
  });

  assert.ok(detection.detections.some((item) => item.name === "React"));
  assert.deepEqual(events, ["detect:start", "detect:finish", "extract:start", "extract:finish"]);
  assert.ok(stages.includes("Detect"));
  assert.ok(stages.includes("Extract"));
  assert.ok(stages.includes("Complete"));
});

test("SDK runs context and acceptance headlessly", async () => {
  const root = await mkdtemp(join(tmpdir(), "brainpack-sdk-"));
  await writeFile(join(root, "README.md"), "# SDK Project\n");
  const engineResult = await context({ projectRoot: root, provider: "generic", options: { useCache: false } });
  assert.equal(engineResult.provider, "generic");

  const created = await plugin({ action: "create", name: "sdk-plugin", cwd: root });
  const report = await acceptance({ target: created.outputPath });
  assert.equal(report.pluginId, "sdk-plugin");
  assert.ok(report.overall >= 70);
});

test("SDK validation and version wrappers work", async () => {
  const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

  assert.match(await version({ rootDir: repoRoot }), /^\d+\.\d+\.\d+$/);
  assert.equal((await validate({ rootDir: repoRoot })).ok, true);
  assert.equal((await release({ rootDir: repoRoot })).ok, true);
});
