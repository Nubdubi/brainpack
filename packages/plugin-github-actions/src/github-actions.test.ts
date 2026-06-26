import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { extractGitHubActionsKnowledge } from "./index.js";

const fixture = path.resolve(process.cwd(), "../..", "packages/plugin-github-actions/fixtures/workflow-basic");

function byTitle(units: Awaited<ReturnType<typeof extractGitHubActionsKnowledge>>["knowledgeUnits"], title: string) {
  const unit = units.find((item) => item.title === title);
  assert.ok(unit, `missing ${title}`);
  return unit;
}

test("GitHub Actions plugin output is deterministic and detects CI/CD signals", async () => {
  const first = await extractGitHubActionsKnowledge({ projectRoot: fixture, detections: [] });
  const second = await extractGitHubActionsKnowledge({ projectRoot: fixture, detections: [] });
  assert.deepEqual(first, second);
  assert.equal(first.knowledgeUnits.length, 7);
  for (const title of ["GitHub Actions workflows", "GitHub Actions CI", "GitHub Actions CD", "GitHub Actions build", "GitHub Actions test", "GitHub Actions release", "GitHub Actions deploy"]) {
    assert.ok(byTitle(first.knowledgeUnits, title).content.includes("Detection: Detected"));
  }
});
