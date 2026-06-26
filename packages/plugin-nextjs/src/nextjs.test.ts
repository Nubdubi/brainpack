import assert from "node:assert/strict";
import test from "node:test";
import { extractNextJsKnowledge } from "./index.js";

test("Next.js plugin output is deterministic and detects App Router signals", async () => {
  const projectRoot = new URL("../fixtures/production-like/", import.meta.url).pathname;
  const first = await extractNextJsKnowledge({ projectRoot, detections: [] });
  const second = await extractNextJsKnowledge({ projectRoot, detections: [] });
  assert.deepEqual(first, second);
  const detected = first.knowledgeUnits.filter((unit) => unit.content.includes("Detection: Detected")).map((unit) => unit.title);
  assert.ok(detected.includes("Next.js framework"));
  assert.ok(detected.includes("Next.js App Router"));
  assert.ok(detected.includes("Next.js Route Handlers"));
  assert.ok(detected.includes("Next.js Metadata API"));
});
