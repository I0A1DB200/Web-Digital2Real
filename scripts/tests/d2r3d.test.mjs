import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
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

test("ENG-R01 drawings derive each DI/DQ allocation and preserve pending physical protocols", async () => {
  const { makeEngineeringDossier, withEngineeringDossier, validateEngineeringDossier, dossierFiles, traceCoverage } =
    await import("../../Frontend/simulators/framework/engineering-dossier.js");
  const { makeSoftwareProject, withSoftwareProject } = await import("../../Frontend/simulators/framework/software.js");
  const { withHardwareDesign } = await import("../../Frontend/simulators/framework/hardware-design.js");
  const { engineeringGraph } = await import("../../Frontend/simulators/framework/engineering.js");
  for (const [cell, count, key] of [["d2r-inspection-cell", 14, "IC"], ["cobot", 7, "CB"]]) {
    const root = new URL(`../../Frontend/simulators/${cell}/`, import.meta.url);
    const { hardwareDesign: hardware } = await import(new URL("hardware-design.js", root));
    const { project: initial } = await import(new URL("project.js", root));
    const { default: sources } = await import(new URL("sw-sources.js", root));
    const { default: swSpec } = await import(new URL("sw-project.js", root));
    const { default: spec } = await import(new URL("eng-spec.js", root));
    const html = await readFile(new URL("index.html", root), "utf8");
    const signalPattern = cell === "cobot" ? /\btag:'([^']+)'/g : /\['[^']*','((?:DI_|DO_|DB_|Vision|Inspection|Safety)[^']*)'(?:,|\])/g;
    const scenePattern = cell === "cobot" ? /registerVisualTarget\('([^']+)'/g : /sensorBeacon\('([^']+)'/g;
    const signals = [...html.matchAll(signalPattern)].map(match => match[1]);
    const scene = [...html.matchAll(scenePattern)].map(match => "3d:" + match[1]);
    const software = makeSoftwareProject({ design: hardware, sources, historical: {}, spec: swSpec,
      signals: signals.map(id => ({ id, type: "BOOL", origin: "unknown" })) });
    const dossier = makeEngineeringDossier(spec, hardware, software);
    const integrated = withEngineeringDossier(withSoftwareProject(withHardwareDesign(initial, hardware), software), dossier);
    assert.deepEqual(validateEngineeringDossier(dossier, integrated, signals, scene), []);
    const graph = engineeringGraph(integrated, signals, scene);
    assert.equal(dossier.terminals.length, count);
    const pairs = dossier.drawings.filter(sheet => ["E02", "E03"].includes(sheet.suffix)).flatMap(sheet =>
      sheet.groups.flatMap(row => row.refs.filter(id => id.startsWith("terminal:"))));
    assert.equal(new Set(pairs).size, count);
    for (const terminal of dossier.terminals) {
      assert.ok(graph.related(terminal.channel).includes(terminal.id));
      assert.equal(graph.relation(terminal.id, terminal.tagId).source, "SW-R01 / ENG-R01");
    }
    assert.equal(dossier.tests.filter(test => test.type.startsWith("physical") && test.status === "pending").length, 2);
    const coverage = traceCoverage(integrated, graph, dossier);
    const files = dossierFiles(dossier, graph, coverage);
    assert.equal(Object.keys(files).filter(path => /^drawings\//.test(path)).length, 14);
    assert.equal(Object.keys(files).filter(path => /^dossier\//.test(path)).length, 20);
    assert.match(files[`drawings/en/${key}-E02.svg`], /Preliminary educational design/);
    assert.match(files[`drawings/es/${key}-N01.svg`], /192\.168\.3[12]\.0\/24/);
    assert.match(files["register/en/protocols.csv"], /Physical FAT.*pending/);
    assert.ok(files["software/ob/OB1.scl"]);
  }
});

test("template dossier uses the same drawing, trace and download services", async () => {
  const { hardwareDesign } = await import("../../docs/templates/d2r-3d/hardware-design.mjs");
  const { buildSoftwareProject } = await import("../../docs/templates/d2r-3d/software-project.mjs");
  const { buildEngineeringDossier } = await import("../../docs/templates/d2r-3d/engineering-project.mjs");
  const { withEngineeringDossier, validateEngineeringDossier } =
    await import("../../Frontend/simulators/framework/engineering-dossier.js");
  const { withSoftwareProject } = await import("../../Frontend/simulators/framework/software.js");
  const { withHardwareDesign } = await import("../../Frontend/simulators/framework/hardware-design.js");
  const software = buildSoftwareProject(hardwareDesign);
  const dossier = buildEngineeringDossier(hardwareDesign, software);
  const baseline = { nodes: [], edges: [] };
  const complete = withEngineeringDossier(withSoftwareProject(withHardwareDesign(baseline, hardwareDesign), software), dossier);
  assert.deepEqual(validateEngineeringDossier(dossier, complete, [], []), []);
});

test("the initializer inherits the acceptance inventory and generates a private runnable M0", async () => {
  const temp = await mkdtemp(join(tmpdir(), "d2r-scaffold-"));
  try {
    const destination = join(temp, "parity-m0");
    const initializer = new URL("../init-d2r-3d.mjs", import.meta.url);
    execFileSync(process.execPath, [fileURLToPath(initializer), destination]);
    const acceptance = await readFile(join(destination, "acceptance.json"), "utf8");
    assert.equal(acceptance, await readFile(new URL("../../docs/templates/d2r-3d/acceptance.json", import.meta.url), "utf8"));
    assert.equal(JSON.parse(acceptance).catalog, "excluded");
    assert.equal(JSON.parse(acceptance).criteria["original-drawing-archive"], "pending");
    const { adapter } = await import(pathToFileURL(join(destination, "simulation/adapter.mjs")));
    assert.equal(adapter.manifest.id, "parity-m0");
    assert.equal(adapter.manifest.maturity, "M0");
    assert.deepEqual(validateManifest(adapter.manifest), []);
    const launcher = await readFile(join(destination, "workspace.html"), "utf8");
    assert.match(launcher, /import .* from "\.\/simulation\/adapter\.mjs"/);
    const { mountWorkspace } = await import(pathToFileURL(join(destination, "workspace.mjs")));
    assert.equal(typeof mountWorkspace, "function");
    const { draftChapter } = await import(pathToFileURL(join(destination, "documentation/chapter-source.mjs")));
    const { hardwareDesign } = await import(pathToFileURL(join(destination, "hardware/design.mjs")));
    const { buildSoftwareProject } = await import(pathToFileURL(join(destination, "software/project.mjs")));
    const { buildEngineeringDossier } = await import(pathToFileURL(join(destination, "documentation/engineering-project.mjs")));
    const dossier = buildEngineeringDossier(hardwareDesign, buildSoftwareProject(hardwareDesign));
    const plan = JSON.parse(await readFile(join(destination, "documentation/plan.json"), "utf8"));
    assert.deepEqual(plan.languages, adapter.manifest.languages);
    assert.equal(plan.chapters.length, dossier.chapters.length);
    for (const language of plan.languages) {
      assert.match(draftChapter(dossier, 3, language), /ENG-R02 · M0/);
      assert.match(draftChapter(dossier, 3, language), /\| --- \|/);
    }
    const publication = new URL("../../Frontend/parity-m0", import.meta.url);
    assert.throws(() => execFileSync(process.execPath, [fileURLToPath(initializer), fileURLToPath(publication)], { stdio: "pipe" }),
      error => error.stderr.toString().includes("outside the Pages publication root"));
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});
