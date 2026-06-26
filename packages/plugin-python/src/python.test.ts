import assert from "node:assert/strict";
import test from "node:test";
import { extractPythonKnowledge } from "./index.js";

test("Python plugin output is deterministic and detects framework signals", async () => {
  const projectRoot = new URL("../fixtures/production-like/", import.meta.url).pathname;
  const first = await extractPythonKnowledge({ projectRoot, detections: [] });
  const second = await extractPythonKnowledge({ projectRoot, detections: [] });
  assert.deepEqual(first, second);
  const detected = first.knowledgeUnits.filter((unit) => unit.content.includes("Detection: Detected")).map((unit) => unit.title);
  assert.ok(detected.includes("Python project"));
  assert.ok(detected.includes("Poetry package manager"));
  assert.ok(detected.includes("FastAPI framework"));
});
