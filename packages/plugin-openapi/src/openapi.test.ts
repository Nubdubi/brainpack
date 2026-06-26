import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { extractOpenApiKnowledge } from "./index.js";

const fixture = path.resolve(process.cwd(), "../..", "packages/plugin-openapi/fixtures/openapi-basic");

function byTitle(units: Awaited<ReturnType<typeof extractOpenApiKnowledge>>["knowledgeUnits"], title: string) {
  const unit = units.find((item) => item.title === title);
  assert.ok(unit, `missing ${title}`);
  return unit;
}

test("OpenAPI plugin output is deterministic and detects API signals", async () => {
  const first = await extractOpenApiKnowledge({ projectRoot: fixture, detections: [] });
  const second = await extractOpenApiKnowledge({ projectRoot: fixture, detections: [] });
  assert.deepEqual(first, second);
  assert.equal(first.knowledgeUnits.length, 5);
  for (const title of ["OpenAPI REST API", "OpenAPI version", "OpenAPI endpoints", "OpenAPI schemas", "OpenAPI authentication"]) {
    assert.ok(byTitle(first.knowledgeUnits, title).content.includes("Detection: Detected"));
  }
});
