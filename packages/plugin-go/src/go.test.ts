import assert from "node:assert/strict";
import test from "node:test";
import { extractGoKnowledge } from "./index.js";

test("Go plugin output is deterministic and detects framework signals", async () => {
  const projectRoot = new URL("../fixtures/production-like/", import.meta.url).pathname;
  const first = await extractGoKnowledge({ projectRoot, detections: [] });
  const second = await extractGoKnowledge({ projectRoot, detections: [] });
  assert.deepEqual(first, second);
  const detected = first.knowledgeUnits.filter((unit) => unit.content.includes("Detection: Detected")).map((unit) => unit.title);
  assert.ok(detected.includes("Go module"));
  assert.ok(detected.includes("Gin framework"));
  assert.ok(detected.includes("Go standard library HTTP"));
});
