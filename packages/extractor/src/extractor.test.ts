import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { extractProject } from "./index.js";

const root = path.resolve(process.cwd(), "../..");
const fixtures = path.join(root, "tests", "detection-fixtures");

async function copyFixture(name: string): Promise<string> {
  const target = await fs.mkdtemp(path.join(os.tmpdir(), `brainpack-extract-${name}-`));
  await fs.cp(path.join(fixtures, name), target, { recursive: true });
  return target;
}

test("extractor produces stable Knowledge Units and hash", async () => {
  const project = await copyFixture("nextjs");
  const first = await extractProject(project);
  const second = await extractProject(project);

  assert.deepEqual(first, second);
  assert.ok(first.knowledgeUnits.length > 0);
  assert.equal(first.hash, second.hash);
});

test("extractor writes required .brain knowledge files", async () => {
  const project = await copyFixture("fastapi");
  const result = await extractProject(project, { write: true });
  const output = path.join(project, ".brain", "knowledge");

  assert.equal(result.outputDirectory, output);
  for (const file of ["knowledge.json", "dependencies.md", "architecture.md", "workflow.md", "rules.md", "detection.json"]) {
    const stat = await fs.stat(path.join(output, file));
    assert.ok(stat.size > 0, `${file} should not be empty`);
  }
});

test("extractor output is valid Brain Engine input shape", async () => {
  const project = await copyFixture("go");
  const result = await extractProject(project);
  const unit = result.knowledgeUnits[0];

  assert.ok(unit.id);
  assert.ok(unit.type);
  assert.ok(unit.title);
  assert.ok(unit.content);
  assert.ok(unit.summary);
  assert.ok(unit.hash);
});
