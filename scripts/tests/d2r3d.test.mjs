import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createMachineAdapter, createReferences, createTrace, validateManifest } from "../../Frontend/simulators/framework/contract.js";
import { sourceArchive } from "../../Frontend/simulators/framework/code-viewer.js";
import inspection from "../../Frontend/simulators/d2r-inspection-cell/manifest.js";
import cobot from "../../Frontend/simulators/cobot/manifest.js";
import sources from "../../Frontend/simulators/cobot/sources.js";
import { adapter as fixture } from "../../docs/templates/d2r-3d/adapter.mjs";

test("production models and minimal third project share the same contract", () => {
  assert.deepEqual(validateManifest(inspection), []);
  assert.deepEqual(validateManifest(cobot), []);
  assert.equal(inspection.model, "state-machine");
  assert.equal(cobot.model, "trace-replay");
  assert.deepEqual(fixture.read(), { time: null, sequence: null, signals: [] });
  assert.equal(fixture.manifest.maturity, "M0");
  assert.match(validateManifest({ ...inspection, maturity: "M3" }).join(" "), /incomplete/);
});

test("signals distinguish missing values, 0 and false and preserve provenance", () => {
  const adapter = createMachineAdapter(cobot, {
    signals: ["absent", "off", "zero"].map(id => ({ id, type: "BOOL", origin: "recorded" })),
    read: () => ({ values: { off: false, zero: 0 } }),
  });
  assert.deepEqual(adapter.read().signals.map(({ value, quality }) => [value, quality]),
    [[null, "unknown"], [false, "available"], [0, "available"]]);
});

test("cross references are bidirectional and reject invalid or redundant edges", () => {
  const refs = createReferences([["a", "b"]], ["a", "b"]);
  assert.deepEqual(refs("a"), ["b"]);
  assert.deepEqual(refs("b"), ["a"]);
  assert.throws(() => createReferences([["a", "c"]], ["a", "b"]), /Invalid/);
  assert.throws(() => createReferences([["a", "b"], ["b", "a"]], ["a", "b"]), /Duplicate/);
});

test("trace is bounded, keeps transitions and drops identical snapshots", () => {
  const trace = createTrace(2);
  const snapshot = value => ({ time: { value }, signals: [] });
  for (const value of [1, 1, 2, 3]) trace.record(snapshot(value));
  assert.deepEqual(trace.recent().map(item => item.time.value), [2, 3]);
});

test("Cobot recorded baseline has 204 scans, 42 commands and six boxes", async () => {
  const html = await readFile(new URL("../../Frontend/simulators/cobot/index.html", import.meta.url), "utf8");
  const trace = JSON.parse(html.match(/^const TRACE=(\[.*\]);$/m)[1]);
  assert.equal(trace.length, 204);
  assert.equal(new Set(trace.map(scan => scan.command_id).filter(Boolean)).size, 42);
  assert.equal(trace.at(-1).box_count, 6);
});

test("ZIP contains every canonical SCL file and rejects traversal paths", async () => {
  assert.throws(() => sourceArchive({ "../bad.scl": "" }), /Unsafe/);
  const zip = new Uint8Array(await sourceArchive(sources).arrayBuffer());
  const view = new DataView(zip.buffer);
  const entries = {};
  const text = new TextDecoder();
  let offset = 0;
  while (view.getUint32(offset, true) === 0x04034b50) {
    const nameSize = view.getUint16(offset + 26, true);
    const size = view.getUint32(offset + 18, true);
    const start = offset + 30 + nameSize;
    entries[text.decode(zip.slice(offset + 30, start))] = text.decode(zip.slice(start, start + size));
    offset = start + size;
  }
  assert.deepEqual(entries, sources);
});

test("engineering graph traverses all references in both directions and rejects inconsistent kinds", async () => {
  const { engineeringGraph, projectEntry } = await import("../../Frontend/simulators/framework/engineering.js");
  const project = {
    nodes: [projectEntry("hw:light", "hardware", "hardware", "Sensor", "Sensor")],
    edges: [["hw:light", "observes", "DI_Light"], ["hw:light", "represents", "3d:light"]],
  };
  const graph = engineeringGraph(project, ["DI_Light"], ["3d:light"]);
  assert.deepEqual(graph.related("DI_Light"), ["hw:light"]);
  assert.deepEqual(graph.related("hw:light"), ["DI_Light", "3d:light"]);
  assert.throws(() => engineeringGraph(project, ["DI_Light"], []), /Invalid represents/);
  assert.throws(() => engineeringGraph({ ...project, edges: [["hw:light", "observes", "3d:light"]] },
    ["DI_Light"], ["3d:light"]), /Invalid observes/);
});

test("a signal with unknown provenance cannot be promoted to a known value", () => {
  const adapter = createMachineAdapter(cobot, {
    signals: [{ id: "DI_Unknown", type: "BOOL", origin: "unknown" }],
    read: () => ({ values: { DI_Unknown: false } }),
  });
  assert.equal(adapter.read().signals[0].value, null);
  assert.equal(adapter.read().signals[0].quality, "unknown");
});

test("Notebook source links round-trip through the product route", async () => {
  const { parseRoute, formatRoute } = await import("../../Frontend/navigation/labRoutes.js");
  const route = { view: "engineering-notes", note: "udt-driven-plc-design" };
  assert.deepEqual(parseRoute(formatRoute(route)), route);
  assert.deepEqual(parseRoute("#engineering-notes/note/a/b"), { view: "engineering-notes" });
});
