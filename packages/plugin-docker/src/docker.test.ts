import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { extractDockerKnowledge } from "./index.js";

const fixture = path.resolve(process.cwd(), "../..", "packages/plugin-docker/fixtures/docker-compose");

function byTitle(units: Awaited<ReturnType<typeof extractDockerKnowledge>>["knowledgeUnits"], title: string) {
  const unit = units.find((item) => item.title === title);
  assert.ok(unit, `missing ${title}`);
  return unit;
}

test("Docker plugin output is deterministic and detects container files", async () => {
  const first = await extractDockerKnowledge({ projectRoot: fixture, detections: [] });
  const second = await extractDockerKnowledge({ projectRoot: fixture, detections: [] });
  assert.deepEqual(first, second);
  assert.equal(first.knowledgeUnits.length, 6);
  for (const title of ["Docker container", "Docker services", "Docker build", "Docker runtime", "Docker networking", "Docker ignore rules"]) {
    assert.ok(byTitle(first.knowledgeUnits, title).content.includes("Detection: Detected"));
  }
});
