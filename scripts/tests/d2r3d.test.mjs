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

test("hardware reference designs retain explicit design capacity and provenance", async () => {
  const { hardwareDesign: ic } = await import("../../Frontend/simulators/d2r-inspection-cell/hardware-design.js");
  const { hardwareDesign: cb } = await import("../../Frontend/simulators/cobot/hardware-design.js");
  const { capacity, ioAddress, validateHardwareDesign } = await import("../../Frontend/simulators/framework/hardware-design.js");
  for (const [design, counts] of [[ic, [[11, 3, 14], [3, 7, 10]]], [cb, [[5, 11, 16], [2, 14, 16]]]]) {
    const options = {
      signals: [...design.io.flatMap(row => row.signal ? [row.signal] : []),
        ...design.network.exchanges.flatMap(exchange => exchange.signals)],
      scene: [...design.parts, ...design.io].flatMap(row => row.scene ? [row.scene] : []),
      blocks: ["plc:cell-control"],
    };
    assert.deepEqual(validateHardwareDesign(design, options), []);
    assert.deepEqual(design.banks.map(bank => Object.values(capacity(design, bank))), counts);
    const invalid = structuredClone(design);
    invalid.io[1].channel = invalid.io[0].channel;
    invalid.network.nodes[1].ip = invalid.network.nodes[0].ip;
    invalid.network.links[1].zPort = invalid.network.links[0].zPort;
    assert.match(validateHardwareDesign(invalid, options).join("\n"), /Duplicate I\/O address\nDuplicate design IP\nInvalid or repeated network port/);
  }
  assert.equal(ioAddress(ic.banks[0], 10), "%I1.2");
  assert.equal(cb.io.find(row => row.signal === "DI_BoxSensor").origin, "unknown");
  assert.equal(ic.io.find(row => row.tag === "DI_DriveReady").signal, null);
});

test("BOM and I/O CSV use canonical records and quote cell content safely", async () => {
  const { hardwareDesign } = await import("../../Frontend/simulators/cobot/hardware-design.js");
  const { hardwareCSV } = await import("../../Frontend/simulators/framework/hardware.js");
  const { csv } = await import("../../Frontend/simulators/framework/hardware-design.js");
  assert.match(hardwareCSV(hardwareDesign, "bom", "es"), /6ES7515-2AM02-0AB0/);
  assert.match(hardwareCSV(hardwareDesign, "io", "en"), /DI_BoxSensor.*%I0\.0.*Absent from trace/);
  assert.equal(csv([["=2+2", 'a"b']]), "\ufeff\"'=2+2\",\"a\"\"b\"\r\n");
});

test("third simulator hardware fixture uses the common validator, graph and export", async () => {
  const { hardwareDesign } = await import("../../docs/templates/d2r-3d/hardware-design.mjs");
  const { validateHardwareDesign, withHardwareDesign } = await import("../../Frontend/simulators/framework/hardware-design.js");
  const { engineeringGraph } = await import("../../Frontend/simulators/framework/engineering.js");
  const { hardwareCSV } = await import("../../Frontend/simulators/framework/hardware.js");
  assert.deepEqual(validateHardwareDesign(hardwareDesign), []);
  const template = withHardwareDesign({ nodes: [], edges: [] }, hardwareDesign);
  const graph = engineeringGraph(template, [], []);
  assert.ok(graph.related("io:fixture").includes("hw:fixture"));
  assert.match(hardwareCSV(hardwareDesign, "io", "en", graph.related), /DI_Fixture.*%I0\.0.*Design only/);
});

test("SW-R01 matches all HW-R01 fields and rejects a broken OB interface", async () => {
  const { makeSoftwareProject, validateSoftwareProject, softwareArchiveFiles, plcTagCSV } =
    await import("../../Frontend/simulators/framework/software.js");
  const { dependencyOrder } = await import("../../Frontend/simulators/framework/plc-source.js");
  for (const [cell, count] of [["d2r-inspection-cell", 13], ["cobot", 27]]) {
    const root = new URL(`../../Frontend/simulators/${cell}/`, import.meta.url);
    const { hardwareDesign: design } = await import(new URL("hardware-design.js", root));
    const { default: sources } = await import(new URL("sw-sources.js", root));
    const { default: historical } = await import(new URL("sources.js", root));
    const { default: spec } = await import(new URL("sw-project.js", root));
    const project = makeSoftwareProject({ design, sources, historical, spec, signals: [] });
    assert.equal(project.blocks.length, count);
    assert.deepEqual(validateSoftwareProject(project), []);
    const archive = softwareArchiveFiles(project);
    assert.equal(Object.keys(archive).length, count + 7);
    assert.match(archive["README.en.txt"], /Import|import/);
    assert.equal(dependencyOrder(project.blocks).at(-1), "ob/OB1.scl");
    assert.match(plcTagCSV(project, "en"), /%I0\.0/);
    const broken = { ...sources, "ob/OB1.scl": sources["ob/OB1.scl"].replace(/\b(?:Field|Command) :=/, "Unbound :=") };
    assert.match(validateSoftwareProject(makeSoftwareProject({ design, sources: broken, historical, spec, signals: [] })).join("\n"),
      /Cyclic FB interface does not match OB1/);
  }
});

test("Cobot historical source fingerprint and frozen transaction event order are unchanged", async () => {
  const { createHash } = await import("node:crypto");
  assert.equal(createHash("sha256").update(JSON.stringify(sources)).digest("hex"),
    "e88c95e7b4aad6e67cb319066e698b22d68c488e978a387c17cfdab60aaa0dca");
  const html = await readFile(new URL("../../Frontend/simulators/cobot/index.html", import.meta.url), "utf8");
  const trace = JSON.parse(html.match(/^const TRACE=(\[.*\]);$/m)[1]);
  const byCommand = new Map();
  const stages = ["submit", "accepted", "done", "clear_result"];
  for (const scan of trace) {
    for (const event of scan.robot_events.split(";").filter(Boolean)) {
      const [stage, id] = event.split(":");
      const entries = byCommand.get(id) ?? [];
      assert.equal(stage, stages[entries.length], `transaction ${id} at scan ${scan.scan}`);
      entries.push(stage);
      byCommand.set(id, entries);
    }
  }
  assert.equal(byCommand.size, 42);
  for (const entries of byCommand.values()) assert.deepEqual(entries, stages);
});

test("Inspection reference declares the seven phase cases and separates vision output from physical I/O", async () => {
  const { default: sources } = await import("../../Frontend/simulators/d2r-inspection-cell/sw-sources.js");
  const source = sources["blocks/FB_ICCell.scl"];
  const cases = [...source.matchAll(/^\s*(\d+):\s*\/\/\s*(FEED|TRAVEL_VISION|INSPECT|TRAVEL_SORT|SORT_STOP|DISCHARGE|PUSH_RETRACT)\b/gm)];
  assert.deepEqual(cases.map(item => [Number(item[1]), item[2]]), [
    [10, "FEED"], [20, "TRAVEL_VISION"], [30, "INSPECT"], [40, "TRAVEL_SORT"],
    [50, "SORT_STOP"], [60, "DISCHARGE"], [70, "PUSH_RETRACT"],
  ]);
  assert.match(source, /Ready AND NOT #Vision\.Busy AND NOT #Vision\.Done/);
  assert.match(source, /#Camera\.Ack/);
  assert.doesNotMatch(source, /%[IQ]/);
});

test("third machine generates PLC hierarchy, tag map and package through the common framework", async () => {
  const { hardwareDesign } = await import("../../docs/templates/d2r-3d/hardware-design.mjs");
  const { buildSoftwareProject } = await import("../../docs/templates/d2r-3d/software-project.mjs");
  const { validateSoftwareProject, softwareArchiveFiles } = await import("../../Frontend/simulators/framework/software.js");
  const project = buildSoftwareProject(hardwareDesign);
  assert.deepEqual(validateSoftwareProject(project), []);
  assert.match(softwareArchiveFiles(project)["plc-tags.en.csv"], /DI_Fixture.*%I0\.0/);
});
