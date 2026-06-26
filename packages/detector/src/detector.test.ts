import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { detectProject } from "./index.js";

const root = path.resolve(process.cwd(), "../..");
const fixtures = path.join(root, "tests", "detection-fixtures");

const expected: Record<string, string> = {
  react: "React",
  nextjs: "Next.js",
  flutter: "Flutter",
  node: "Node.js",
  fastapi: "FastAPI",
  python: "Python",
  go: "Go",
  c: "C",
  cpp: "C++",
  csharp: "C#",
  "objective-c": "Objective-C",
  java: "Java",
  kotlin: "Kotlin",
  arduino: "Arduino",
  unity: "Unity",
  godot: "Godot",
  laravel: "Laravel",
  django: "Django",
  spring: "Spring",
  rust: "Rust"
};

test("detector recognizes deterministic fixture technologies", async () => {
  for (const [fixture, technology] of Object.entries(expected)) {
    const first = await detectProject(path.join(fixtures, fixture));
    const second = await detectProject(path.join(fixtures, fixture));
    const names = first.detections.map((item) => item.name);

    assert.deepEqual(first, second);
    assert.ok(names.includes(technology), `${fixture} should include ${technology}`);
    assert.ok(first.hash);
  }
});

test("detector confidence items include required fields", async () => {
  const result = await detectProject(path.join(fixtures, "react"));
  const react = result.detections.find((item) => item.name === "React");

  assert.ok(react);
  assert.equal(react.status, "Detected");
  assert.equal(react.confidence, 100);
  assert.equal(react.source, "package.json");
  assert.ok(react.reason);
});

test("detector resolves and reports the intended project root", async () => {
  const requiredFixtures: Record<string, string> = {
    flutter: "Flutter",
    nextjs: "Next.js",
    react: "React",
    go: "Go",
    python: "Python",
    csharp: "C#",
    arduino: "Arduino"
  };

  for (const [fixture, technology] of Object.entries(requiredFixtures)) {
    const projectRoot = path.join(fixtures, fixture);
    const result = await detectProject(projectRoot);
    const names = result.detections.map((item) => item.name);

    assert.equal(result.projectRoot, projectRoot);
    assert.equal(result.debug.resolvedProjectRoot, projectRoot);
    assert.ok(result.debug.filesScanned.length > 0, `${fixture} should scan project files`);
    assert.ok(names.includes(technology), `${fixture} should include ${technology}`);
    if (fixture !== "nextjs" && fixture !== "react") {
      assert.equal(names.includes("TypeScript"), false, `${fixture} should not inherit BrainPack TypeScript detection`);
      assert.equal(names.includes("pnpm"), false, `${fixture} should not inherit BrainPack pnpm detection`);
    }
  }
});

test("detector reports unsupported projects without fallback", async () => {
  const result = await detectProject(path.join(root, "tests", "fixtures", "empty-project"));

  assert.deepEqual(result.detections, []);
  assert.ok(result.warnings.includes("No supported project detected."));
  assert.equal(result.debug.filesScanned.length, 0);
});
