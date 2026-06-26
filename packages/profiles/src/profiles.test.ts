import assert from "node:assert/strict";
import test from "node:test";
import { applyProfilePreferences, formatProfile, getProfile, listProfiles, type ProfileKnowledgeUnit } from "./index.js";

const units: ProfileKnowledgeUnit[] = [
  { id: "memory", type: "memory", title: "Memory", priority: 100, confidence: 100 },
  { id: "rule", type: "coding_rule", title: "Rule", priority: 50, confidence: 100 },
  { id: "architecture", type: "architecture", title: "Architecture", priority: 10, confidence: 100 },
  { id: "testing", type: "testing", title: "Testing", priority: 30, confidence: 100 },
];

test("profiles list and lookup are deterministic", () => {
  const names = listProfiles().map((profile) => profile.id);
  assert.deepEqual(names, [...names].sort());
  assert.equal(getProfile("codex").id, "codex");
  assert.throws(() => getProfile("missing"), /Unknown BrainPack profile/);
});

test("profile preferences remove excluded types and order by profile priorities", () => {
  const result = applyProfilePreferences(units, "codex");
  assert.deepEqual(result.units.map((unit) => unit.id), ["rule", "architecture", "testing"]);
  assert.deepEqual(result.removedUnitIds, ["memory"]);
  assert.match(result.reasons[0], /excludedKnowledgeTypes/);
});

test("profile formatting is stable", () => {
  const formatted = formatProfile(getProfile("claude"));
  assert.match(formatted, /BrainPack Profile: claude/);
  assert.match(formatted, /Compression Strategy:/);
  assert.match(formatted, /Maximum Context Budget:/);
});
