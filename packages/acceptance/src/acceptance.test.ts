import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { runAcceptance } from "./index.js";

async function createAcceptedFixture(root: string): Promise<string> {
  const pluginRoot = join(root, "accepted-plugin");
  await mkdir(join(pluginRoot, "src"), { recursive: true });
  await mkdir(join(pluginRoot, "tests"), { recursive: true });
  await mkdir(join(pluginRoot, "fixtures", "minimal-project"), { recursive: true });
  await writeFile(join(pluginRoot, "plugin.json"), `${JSON.stringify({
    id: "accepted-plugin",
    name: "Accepted Plugin",
    version: "0.1.0",
    brainpackVersion: "0.1.1",
    description: "Accepted BrainPack plugin fixture.",
    author: "BrainPack Maintainers",
    license: "MIT",
    homepage: "https://github.com/example/accepted-plugin#readme",
    repository: "https://github.com/example/accepted-plugin",
    keywords: ["brainpack", "plugin"],
    languages: [],
    frameworks: ["react"],
    platforms: [],
    capabilities: ["detect", "extract", "enrich", "validate"],
    dependencies: [],
    optionalDependencies: [],
    supportedProviders: ["generic"],
    supportedOperatingSystems: ["darwin", "linux", "win32"],
    minimumEngineVersion: "0.1.1",
    status: "Experimental",
  }, null, 2)}\n`);
  await writeFile(join(pluginRoot, "README.md"), "# Accepted Plugin\n");
  await writeFile(join(pluginRoot, "LICENSE"), "MIT\n");
  await writeFile(join(pluginRoot, "CHANGELOG.md"), "# Changelog\n");
  await writeFile(join(pluginRoot, "src", "index.ts"), "export const plugin = {};\n");
  await writeFile(join(pluginRoot, "tests", "plugin.test.md"), "# Tests\n");
  await writeFile(join(pluginRoot, "fixtures", "minimal-project", "expected-knowledge.json"), "[]\n");
  return pluginRoot;
}

test("acceptance suite scores a generated plugin deterministically", async () => {
  const root = await mkdtemp(join(tmpdir(), "brainpack-acceptance-"));
  const pluginRoot = await createAcceptedFixture(root);
  const first = await runAcceptance(pluginRoot);
  const second = await runAcceptance(pluginRoot);

  assert.equal(first.hash, second.hash);
  assert.equal(first.overall, second.overall);
  assert.equal(first.badge, second.badge);
  assert.equal(first.certification, second.certification);
  assert.equal(first.scores.Manifest, 100);
  assert.equal(first.scores["Hash Stability"], 100);
  assert.match(await readFile(first.reportPath, "utf-8"), /Acceptance Report/);
  assert.match(await readFile(first.badgePath, "utf-8"), /Badge:/);
});

test("acceptance suite produces recommendations for incomplete plugin", async () => {
  const root = await mkdtemp(join(tmpdir(), "brainpack-acceptance-"));
  const report = await runAcceptance(root);

  assert.equal(report.certification, "Not Certified");
  assert.ok(report.recommendations.length > 0);
  assert.equal(report.scores.Manifest, 0);
});
