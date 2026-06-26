import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { createPlugin, doctorPlugin, lintPlugin, packagePlugin, testPlugin, validatePlugin } from "./index.js";

test("PDK creates a deterministic generic plugin scaffold", async () => {
  const root = await mkdtemp(join(tmpdir(), "brainpack-pdk-"));
  const result = await createPlugin("Example Plugin", { cwd: root, template: "generic" });

  assert.equal(result.ok, true);
  assert.match(result.outputPath ?? "", /example-plugin$/);
  const manifest = JSON.parse(await readFile(join(result.outputPath ?? "", "plugin.json"), "utf-8"));
  assert.equal(manifest.id, "example-plugin");
  assert.deepEqual(manifest.capabilities, ["detect", "extract", "validate"]);
});

test("PDK validator, lint, test, doctor, and package pass for generated plugin", async () => {
  const root = await mkdtemp(join(tmpdir(), "brainpack-pdk-"));
  const created = await createPlugin("Framework Plugin", { cwd: root, template: "framework" });
  const pluginRoot = created.outputPath ?? "";

  assert.equal((await validatePlugin(pluginRoot)).ok, true);
  assert.equal((await lintPlugin(pluginRoot)).ok, true);
  assert.equal((await testPlugin(pluginRoot)).ok, true);
  assert.equal((await doctorPlugin(pluginRoot)).ok, true);
  const packaged = await packagePlugin(pluginRoot);
  assert.equal(packaged.ok, true);
  assert.match(packaged.outputPath ?? "", /dist\/brainpack-plugin$/);
});
