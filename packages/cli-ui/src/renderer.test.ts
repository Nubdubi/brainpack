import assert from "node:assert/strict";
import test from "node:test";
import { renderFooter, renderHeader, renderProgress, renderScore, renderSection, renderStatus, renderTable } from "./renderer.js";

test("header and footer render deterministically", () => {
  assert.match(renderHeader({ version: "0.1.1", project: "/tmp/app", command: "analyze", width: 80 }), /🧠 BrainPack/);
  assert.match(renderFooter("0.1.1", 80), /https:\/\/github.com\/brainpack\/brainpack/);
});

test("components render deterministic status, score, progress, and table", () => {
  assert.equal(renderStatus("PASS"), "[PASS]");
  assert.equal(renderProgress(79, 20), "████████████████░░░░ 79%");
  assert.match(renderScore(100), /Outstanding/);
  assert.match(renderTable([["Name", "Status"], ["Spec", "PASS"]]), /Name/);
  assert.match(renderSection("Status", ["Ready"], 80), /Status/);
});
