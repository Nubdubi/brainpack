import assert from "node:assert/strict";
import test from "node:test";
import { extractReactKnowledge } from "./index.js";

test("React plugin output is deterministic and detects React signals", async () => {
  const projectRoot = new URL("../fixtures/production-like/", import.meta.url).pathname;
  const first = await extractReactKnowledge({ projectRoot, detections: [] });
  const second = await extractReactKnowledge({ projectRoot, detections: [] });
  assert.deepEqual(first, second);
  const detected = first.knowledgeUnits.filter((unit) => unit.content.includes("Detection: Detected")).map((unit) => unit.title);
  assert.ok(detected.includes("React framework"));
  assert.ok(detected.includes("React Hooks"));
  assert.ok(detected.includes("Zustand state management"));
  assert.ok(detected.includes("React Query / TanStack Query"));
});
