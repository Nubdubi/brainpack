import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { extractFlutterKnowledge } from "./index.js";

const root = path.resolve(process.cwd(), "../..");
const fixtures = path.join(root, "packages", "plugin-flutter", "fixtures");

function fixture(name: string): string {
  return path.join(fixtures, name);
}

async function units(name: string) {
  return (await extractFlutterKnowledge({ projectRoot: fixture(name), detections: [] })).knowledgeUnits;
}

function byTitle(items: Awaited<ReturnType<typeof units>>, title: string) {
  const unit = items.find((item) => item.title === title);
  assert.ok(unit, `missing unit ${title}`);
  return unit;
}

function isDetected(unit: { content: string }): boolean {
  return unit.content.includes("Detection: Detected");
}

function isNotDetected(unit: { content: string }): boolean {
  return unit.content.includes("Detection: NotDetected");
}

function assertBpsCompatible(unit: Record<string, unknown>): void {
  for (const field of [
    "id",
    "type",
    "title",
    "content",
    "summary",
    "priority",
    "scope",
    "source",
    "version",
    "tags",
    "dependencies",
    "relatedUnits",
    "providerCompatibility",
    "createdAt",
    "updatedAt",
    "confidence",
    "hash",
  ]) {
    assert.ok(field in unit, `missing ${field}`);
  }
  assert.equal(typeof unit.id, "string");
  assert.equal(typeof unit.hash, "string");
  assert.equal(Array.isArray(unit.tags), true);
  assert.equal(Array.isArray(unit.dependencies), true);
  assert.equal(Array.isArray(unit.relatedUnits), true);
  assert.equal(typeof unit.providerCompatibility, "object");
  assert.equal(typeof unit.confidence, "number");
}

test("Flutter plugin output is deterministic with stable hashes", async () => {
  const first = await units("flutter-riverpod");
  const second = await units("flutter-riverpod");

  assert.deepEqual(first, second);
  assert.ok(first.length > 20);
  for (const unit of first) {
    assert.ok(unit.hash);
    assertBpsCompatible(unit as unknown as Record<string, unknown>);
  }
});

test("detects Flutter, Dart, pub, entrypoint, widgets, setState, testing, and linting", async () => {
  const result = await units("flutter-default-counter");

  assert.equal(isDetected(byTitle(result, "Flutter framework")), true);
  assert.equal(isDetected(byTitle(result, "Dart language")), true);
  assert.equal(isDetected(byTitle(result, "pub package manager")), true);
  assert.equal(isDetected(byTitle(result, "Flutter entrypoint")), true);
  assert.equal(isDetected(byTitle(result, "MaterialApp usage")), true);
  assert.equal(isDetected(byTitle(result, "StatefulWidget usage")), true);
  assert.equal(isDetected(byTitle(result, "StatelessWidget usage")), true);
  assert.equal(isDetected(byTitle(result, "setState usage")), true);
  assert.equal(isDetected(byTitle(result, "Flutter testing setup")), true);
  assert.equal(isDetected(byTitle(result, "Flutter linting setup")), true);
});

test("detects Riverpod state management and GoRouter routing without false backend positives", async () => {
  const result = await units("flutter-riverpod");

  assert.equal(isDetected(byTitle(result, "State management: Riverpod")), true);
  assert.equal(isNotDetected(byTitle(result, "State management: Provider")), true);
  assert.equal(isDetected(byTitle(result, "Routing: GoRouter")), true);
  assert.equal(isNotDetected(byTitle(result, "Backend SDK: Supabase")), true);
  assert.equal(isNotDetected(byTitle(result, "Backend SDK: Firebase")), true);
});

test("detects backend SDKs and REST indicators", async () => {
  const result = await units("flutter-supabase");

  assert.equal(isDetected(byTitle(result, "Backend SDK: Supabase")), true);
  assert.equal(isDetected(byTitle(result, "Backend SDK: Dio")), true);
  assert.equal(isDetected(byTitle(result, "Backend SDK: http")), true);
  assert.equal(isDetected(byTitle(result, "Backend SDK: GraphQL")), true);
  assert.equal(isDetected(byTitle(result, "Backend SDK: REST indicators")), true);
});

test("detects routing libraries", async () => {
  const result = await units("flutter-go-router");

  assert.equal(isDetected(byTitle(result, "Routing: Navigator")), true);
  assert.equal(isDetected(byTitle(result, "Routing: MaterialApp routes")), true);
  assert.equal(isDetected(byTitle(result, "Routing: GoRouter")), true);
  assert.equal(isDetected(byTitle(result, "Routing: AutoRoute")), true);
  assert.equal(isDetected(byTitle(result, "Routing: Beamer")), true);
});

test("detects code generation tools", async () => {
  const result = await units("flutter-freezed");

  assert.equal(isDetected(byTitle(result, "Code generation: build_runner")), true);
  assert.equal(isDetected(byTitle(result, "Code generation: freezed")), true);
  assert.equal(isDetected(byTitle(result, "Code generation: json_serializable")), true);
  assert.equal(isDetected(byTitle(result, "Code generation: retrofit")), true);
  assert.equal(isDetected(byTitle(result, "Code generation: riverpod_generator")), true);
});

test("empty Flutter fixture produces explicit NotDetected units and no false positives", async () => {
  const result = await units("flutter-empty");

  assert.equal(isDetected(byTitle(result, "Flutter framework")), true);
  assert.equal(isNotDetected(byTitle(result, "State management: Riverpod")), true);
  assert.equal(isNotDetected(byTitle(result, "Routing: GoRouter")), true);
  assert.equal(isNotDetected(byTitle(result, "Backend SDK: Supabase")), true);
  assert.equal(isNotDetected(byTitle(result, "Code generation: freezed")), true);
});
