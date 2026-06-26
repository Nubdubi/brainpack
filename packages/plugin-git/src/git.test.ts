import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { extractGitKnowledge } from "./index.js";

const fixture = path.resolve(process.cwd(), "../..", "packages/plugin-git/fixtures/git-basic");

function byTitle(units: Awaited<ReturnType<typeof extractGitKnowledge>>["knowledgeUnits"], title: string) {
  const unit = units.find((item) => item.title === title);
  assert.ok(unit, `missing ${title}`);
  return unit;
}

test("Git plugin output is deterministic and detects local repository data", async () => {
  const first = await extractGitKnowledge({ projectRoot: fixture, detections: [] });
  const second = await extractGitKnowledge({ projectRoot: fixture, detections: [] });
  assert.deepEqual(first, second);
  assert.equal(first.knowledgeUnits.length, 8);
  assert.ok(byTitle(first.knowledgeUnits, "Git repository").content.includes("Detection: Detected"));
  assert.ok(byTitle(first.knowledgeUnits, "Git version control").content.includes("Detection: Detected"));
  assert.ok(byTitle(first.knowledgeUnits, "Git ignore rules").content.includes("Detection: Detected"));
  assert.ok(byTitle(first.knowledgeUnits, "Git branch").content.includes("main"));
  assert.ok(byTitle(first.knowledgeUnits, "Git branch strategy").content.includes("main"));
  assert.ok(byTitle(first.knowledgeUnits, "Git remote").content.includes("git@example.com"));
  assert.ok(byTitle(first.knowledgeUnits, "Git tags").content.includes("v0.1.0"));
  assert.ok(byTitle(first.knowledgeUnits, "Git commit metadata").content.includes("0123456789abcdef"));
});
