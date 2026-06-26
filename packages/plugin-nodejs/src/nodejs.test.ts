import assert from "node:assert/strict";
import test from "node:test";
import { extractNodeJsKnowledge } from "./index.js";

test("Node.js plugin output is deterministic and detects backend signals", async () => {
  const projectRoot = new URL("../fixtures/production-like/", import.meta.url).pathname;
  const first = await extractNodeJsKnowledge({ projectRoot, detections: [] });
  const second = await extractNodeJsKnowledge({ projectRoot, detections: [] });
  assert.deepEqual(first, second);
  const detected = first.knowledgeUnits.filter((unit) => unit.content.includes("Detection: Detected")).map((unit) => unit.title);
  assert.ok(detected.includes("Node.js runtime"));
  assert.ok(detected.includes("Express backend"));
  assert.ok(detected.includes("dotenv configuration"));
  assert.ok(detected.includes("ESM module system"));
});
