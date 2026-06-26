import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { extractSupabaseKnowledge } from "./index.js";

const fixture = path.resolve(process.cwd(), "../..", "packages/plugin-supabase/fixtures/supabase-js");

function byTitle(units: Awaited<ReturnType<typeof extractSupabaseKnowledge>>["knowledgeUnits"], title: string) {
  const unit = units.find((item) => item.title === title);
  assert.ok(unit, `missing ${title}`);
  return unit;
}

function detected(unit: { content: string }): boolean {
  return unit.content.includes("Detection: Detected");
}

function assertShape(unit: Record<string, unknown>): void {
  for (const field of ["id", "type", "title", "content", "summary", "priority", "scope", "source", "version", "tags", "dependencies", "relatedUnits", "providerCompatibility", "createdAt", "updatedAt", "confidence", "hash"]) {
    assert.ok(field in unit, `missing ${field}`);
  }
}

test("Supabase plugin produces deterministic BPS-compatible units", async () => {
  const first = await extractSupabaseKnowledge({ projectRoot: fixture, detections: [] });
  const second = await extractSupabaseKnowledge({ projectRoot: fixture, detections: [] });
  assert.deepEqual(first, second);
  assert.equal(first.knowledgeUnits.length, 8);
  first.knowledgeUnits.forEach((unit) => assertShape(unit as unknown as Record<string, unknown>));
});

test("Supabase plugin detects requested technology signals", async () => {
  const result = await extractSupabaseKnowledge({ projectRoot: fixture, detections: [] });
  for (const title of ["Supabase backend", "Supabase authentication", "Supabase storage", "Supabase realtime", "Supabase database", "Supabase migrations", "Supabase Row Level Security (RLS)"]) {
    assert.equal(detected(byTitle(result.knowledgeUnits, title)), true);
  }
});
