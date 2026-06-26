import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { extractFirebaseKnowledge } from "./index.js";

const fixture = path.resolve(process.cwd(), "../..", "packages/plugin-firebase/fixtures/firebase-web");

function byTitle(units: Awaited<ReturnType<typeof extractFirebaseKnowledge>>["knowledgeUnits"], title: string) {
  const unit = units.find((item) => item.title === title);
  assert.ok(unit, `missing ${title}`);
  return unit;
}

function detected(unit: { content: string }): boolean {
  return unit.content.includes("Detection: Detected");
}

test("Firebase plugin output is deterministic and detects requested signals", async () => {
  const first = await extractFirebaseKnowledge({ projectRoot: fixture, detections: [] });
  const second = await extractFirebaseKnowledge({ projectRoot: fixture, detections: [] });
  assert.deepEqual(first, second);
  assert.equal(first.knowledgeUnits.length, 8);
  for (const unit of first.knowledgeUnits) {
    assert.ok(unit.id);
    assert.ok(unit.hash);
    assert.equal(Array.isArray(unit.tags), true);
  }
  for (const title of ["Firebase core", "Firebase authentication", "Firebase Firestore", "Firebase Storage", "Firebase Messaging", "Firebase Analytics", "Firebase Crash Reporting", "Firebase Remote Config"]) {
    assert.equal(detected(byTitle(first.knowledgeUnits, title)), true);
  }
});
