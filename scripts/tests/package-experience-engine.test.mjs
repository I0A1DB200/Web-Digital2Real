import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  access,
  cp,
  mkdtemp,
  mkdir,
  readFile,
  rm,
  writeFile
} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { packageExperienceEngine } from "../package-experience-engine.mjs";
import { parseExperienceYaml } from "../../experience-engine/adapter/yamlExperienceAdapter.js";

const repositoryRoot = new URL("../../", import.meta.url);
const reservedTerms = [
  "root_cause",
  "scoring",
  "correct_answer",
  "rationale",
  "consequence",
  "debrief",
  "fault_model",
  "diagnostic_model"
];

async function createRepository() {
  const root = await mkdtemp(path.join(os.tmpdir(), "digital2real-package-"));
  await cp(new URL("../../experience-engine/", import.meta.url), path.join(root, "experience-engine"), {
    recursive: true
  });
  await cp(new URL("../../content/experiences/", import.meta.url), path.join(root, "content", "experiences"), {
    recursive: true
  });
  await cp(new URL("../../content/environments/", import.meta.url), path.join(root, "content", "environments"), {
    recursive: true
  });
  await mkdir(path.join(root, "Frontend", "generated"), { recursive: true });
  await mkdir(path.join(root, "Frontend", "assets", "images"), { recursive: true });
  await cp(new URL("../../Frontend/simulators/", import.meta.url), path.join(root, "Frontend", "simulators"), { recursive: true });
  return root;
}

const publishedEnvironments = ["ENV-001", "ENV-002", "ENV-003", "ENV-004"];
const publishedPracticeIds = Array.from({ length: 40 }, (_, i) =>
  `EE-${String(i + 1).padStart(4, "0")}`);

async function setFixtureEnv001Preview(root) {
  const file = path.join(root, "content/environments/ENV-001-automated-factory/environment.yaml");
  const source = await readFile(file, "utf8");
  const lifecycle = /^(  lifecycle: )(")?(published|preview)(")?$/m;
  assert.match(source, lifecycle);
  await writeFile(file, source.replace(lifecycle, "$1$2preview$4"), "utf8");
}

async function readJson(location) {
  return JSON.parse(await readFile(location, "utf8"));
}

async function sha256(location) {
  return createHash("sha256").update(await readFile(location)).digest("hex");
}

test("evidence-only media packages in both locales and missing physical files fail without replacing the package", async t => {
  const root = await createRepository();
  t.after(() => rm(root, { recursive: true, force: true }));
  // Only the isolated temporary copy is adapted; production YAML is untouched.
  const experienceRoot = path.join(root, "content", "experiences", "sensors", "EE-0001-sensor-on-plc-input-off");
  const sourcePath = path.join(experienceRoot, "experience.yaml");
  const source = await readFile(sourcePath, "utf8");
  // Bound the mutation to the recovery evidence block and replace its existing
  // media authority, rather than inserting a second mapping key.
  const recoveryBlock = /(^    - id: "EVID-08-RECOVERY"\r?\n)([\s\S]*?)(?=^    - id:|^  \w)/m;
  assert.match(source, recoveryBlock);
  const adapted = source
.replace(recoveryBlock, (block) => {
      assert.match(block, /^      media_ids:.*$/m);
      return block.replace(/^      media_ids:.*$/m, '      media_ids: ["RESULT-ONLY"]');
    })
    .replace("  completion:", '      - id: "RESULT-ONLY"\n        type: "image"\n        src: "assets/EXP-SENSOR-SIGNAL-001/result-only.svg"\n        alt: "Result fixture"\n        purpose: "evidence"\n  completion:');
  assert.notEqual(adapted, source);
  assert.deepEqual(parseExperienceYaml(adapted).public.evidence.find(item => item.id === "EVID-08-RECOVERY").media_ids, ["RESULT-ONLY"]);
  await writeFile(sourcePath, adapted, "utf8");
  for (const language of ["es", "en"]) {
    const localePath = path.join(experienceRoot, "locales", `${language}.yaml`);
    const locale = await readFile(localePath, "utf8");
    await writeFile(localePath, locale.replace("  assets:", '  assets:\n    RESULT-ONLY:\n      alt: "Result fixture"\n      caption: "Result fixture caption"'), "utf8");
  }
  const physicalAsset = path.join(experienceRoot, "assets", "result-only.svg");
  await writeFile(physicalAsset, '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="9"><rect width="16" height="9"/></svg>');
  await packageExperienceEngine({ repositoryRoot: root, mode: "preview" });
  const output = path.join(root, "Frontend", "generated", "experience-engine");
  for (const language of ["es", "en"]) {
    const artifact = await readJson(path.join(output, "experiences", `EXP-SENSOR-SIGNAL-001.${language}.json`));
    assert.deepEqual(artifact.public.evidence.find(item => item.id === "EVID-08-RECOVERY").media_ids, ["RESULT-ONLY"]);
    assert.equal(artifact.public.stages.some(stage => stage.media_ids?.includes("RESULT-ONLY")), false);
    assert.equal(artifact.public.completion.media_ids.includes("RESULT-ONLY"), false);
  }
  const packagedAsset = path.join(output, "assets", "EXP-SENSOR-SIGNAL-001", "result-only.svg");
  assert.equal(await sha256(packagedAsset), await sha256(physicalAsset));
  const originalCatalog = await sha256(path.join(output, "catalog.json"));
  await rm(physicalAsset);
  await assert.rejects(packageExperienceEngine({ repositoryRoot: root, mode: "preview" }), /result-only\.svg/);
  assert.equal(await sha256(path.join(output, "catalog.json")), originalCatalog);
  await access(packagedAsset);
});

test("ENV-002 is authored as a V2 field instrumentation environment", async t => {
  const root = await createRepository();
  t.after(() => rm(root, { recursive: true, force: true }));

  const source = path.join(root, "content", "environments", "ENV-002-field-instrumentation", "environment.yaml");
  const definition = await readFile(source, "utf8");

  assert.match(definition, /contract_version:\s*"2\.0\.0"/u, "ENV-002 must declare the V2 environment contract.");
  assert.match(definition, /title:\s*"Field Instrumentation"/u, "ENV-002 title must reflect field instrumentation.");
  assert.match(definition, /theory:\s*"theory\.yaml"/u, "ENV-002 must declare the theory source.");
});

test("preview packages every eligible canonical Experience", async t => {
  const root = await createRepository();
  t.after(() => rm(root, { recursive: true, force: true }));

  const result = await packageExperienceEngine({ repositoryRoot: root, mode: "preview" });
  const generatedRoot = path.join(root, "Frontend", "generated", "experience-engine");
  const catalog = await readJson(path.join(generatedRoot, "catalog.json"));

  assert.deepEqual(result.packaged, [...["EXP-BACNET-DEVICE-029", "EXP-CANOPEN-NODE-028", "EXP-ETHERCAT-SLAVE-027", "EXP-FLOW-LOOP-017", "EXP-GRAPH-SEQUENCE-007", "EXP-HMI-STATE-009", "EXP-IMPULSE-LAG-019", "EXP-INDUCTIVE-GAP-011", "EXP-IOLINK-DEVICE-008", "EXP-LEVEL-REFERENCE-018", "EXP-LOOP-COMPLIANCE-020", "EXP-MODBUS-RTU-025", "EXP-MODBUS-TCP-026", "EXP-MULTISYSTEM-JAM-010", "EXP-OPCUA-DATA-030", "EXP-PNEUMATIC-CYLINDER-004", "EXP-PNEUMATIC-CYLINDER-014", "EXP-PNEUMATIC-LINE-013", "EXP-PRESSURE-SCALING-012", "EXP-PROFIBUS-STATION-023", "EXP-PROFIBUS-TERMINATION-024", "EXP-PROFINET-DEVICE-021", "EXP-PROFINET-DEVICE-022", "EXP-PROFINET-LINK-006", "EXP-SAFETY-GATE-005", "EXP-SENSOR-INTERMITTENT-002", "EXP-SENSOR-SIGNAL-001", "EXP-SICK-DISTANCE-015", "EXP-THERMOCOUPLE-POLARITY-016", "EXP-VFD-AUTHORITY-003"], ...["EXP-CB-DIAG-044", "EXP-CB-DIAG-045", "EXP-CB-DIAG-046", "EXP-IC-DIAG-041", "EXP-IC-DIAG-042", "EXP-IC-DIAG-043"], ...["EXP-ELECTRICAL-SUPPLY-031", "EXP-ELECTRICAL-CONTACTOR-032", "EXP-ELECTRICAL-OVERLOAD-033", "EXP-ELECTRICAL-PHASE-034", "EXP-ELECTRICAL-PROTECTION-035", "EXP-ELECTRICAL-RETURN-036", "EXP-ELECTRICAL-CONTACT-037", "EXP-ELECTRICAL-ROTATION-038", "EXP-ELECTRICAL-DROP-039", "EXP-ELECTRICAL-INSULATION-040"]].sort());
  assert.deepEqual(result.environments, ["ENV-001", "ENV-002", "ENV-003", "ENV-004"]);
  assert.equal(result.skipped.length, 2);
  assert.equal(catalog.experiences.length, 46);
  const bacnet = catalog.experiences.find(item => item.id === "EXP-BACNET-DEVICE-029");
  assert.equal(bacnet.editorialId, "EE-0029");
  assert.equal(bacnet.locales.es, "experiences/EXP-BACNET-DEVICE-029.es.json");
  assert.equal(bacnet.locales.en, "experiences/EXP-BACNET-DEVICE-029.en.json");
  const opcua = catalog.experiences.find(item => item.id === "EXP-OPCUA-DATA-030");
  assert.equal(opcua.editorialId, "EE-0030");
  assert.equal(opcua.locales.es, "experiences/EXP-OPCUA-DATA-030.es.json");
  assert.equal(opcua.locales.en, "experiences/EXP-OPCUA-DATA-030.en.json");
  const canopen = catalog.experiences.find(item => item.id === "EXP-CANOPEN-NODE-028");
  assert.equal(canopen.editorialId, "EE-0028");
  assert.equal(canopen.locales.es, "experiences/EXP-CANOPEN-NODE-028.es.json");
  assert.equal(canopen.locales.en, "experiences/EXP-CANOPEN-NODE-028.en.json");
  const ethercat = catalog.experiences.find(item => item.id === "EXP-ETHERCAT-SLAVE-027");
  assert.equal(ethercat.editorialId, "EE-0027");
  assert.equal(ethercat.locales.es, "experiences/EXP-ETHERCAT-SLAVE-027.es.json");
  assert.equal(ethercat.locales.en, "experiences/EXP-ETHERCAT-SLAVE-027.en.json");
  const flowLoop = catalog.experiences.find(item => item.id === "EXP-FLOW-LOOP-017");
  assert.equal(flowLoop.editorialId, "EE-0017");
  assert.equal(flowLoop.locales.es, "experiences/EXP-FLOW-LOOP-017.es.json");
  assert.equal(flowLoop.locales.en, "experiences/EXP-FLOW-LOOP-017.en.json");
  const levelReference = catalog.experiences.find(item => item.id === "EXP-LEVEL-REFERENCE-018");
  assert.equal(levelReference.editorialId, "EE-0018");
  assert.equal(levelReference.locales.es, "experiences/EXP-LEVEL-REFERENCE-018.es.json");
  assert.equal(levelReference.locales.en, "experiences/EXP-LEVEL-REFERENCE-018.en.json");
  const impulseLag = catalog.experiences.find(item => item.id === "EXP-IMPULSE-LAG-019");
  assert.equal(impulseLag.editorialId, "EE-0019");
  assert.equal(impulseLag.locales.es, "experiences/EXP-IMPULSE-LAG-019.es.json");
  assert.equal(impulseLag.locales.en, "experiences/EXP-IMPULSE-LAG-019.en.json");
  const loopCompliance = catalog.experiences.find(item => item.id === "EXP-LOOP-COMPLIANCE-020");
  assert.equal(loopCompliance.editorialId, "EE-0020");
  assert.equal(loopCompliance.locales.es, "experiences/EXP-LOOP-COMPLIANCE-020.es.json");
  assert.equal(loopCompliance.locales.en, "experiences/EXP-LOOP-COMPLIANCE-020.en.json");
  const inductive = catalog.experiences.find(item => item.editorialId === "EE-0011");
  assert.equal(inductive.id, "EXP-INDUCTIVE-GAP-011");
  assert.equal(inductive.locales.es, "experiences/EXP-INDUCTIVE-GAP-011.es.json");
  assert.equal(inductive.locales.en, "experiences/EXP-INDUCTIVE-GAP-011.en.json");
  for (let i = 1; i <= 7; i++) {
    const name = `${String(i).padStart(2, "0")}.png`;
    assert.equal(await sha256(path.join(generatedRoot, "assets", inductive.id, name)),
      await sha256(path.join(root, "content", "experiences", "sensors", "EE-0011-inductive-sensor-not-detecting", "assets", name)));
  }
  const remaining = catalog.experiences.find(item => item.id === "EXP-SENSOR-SIGNAL-001");
  const intermittent = catalog.experiences.find(item => item.id === "EXP-SENSOR-INTERMITTENT-002");
  const drive = catalog.experiences.find(item => item.id === "EXP-VFD-AUTHORITY-003");
  const pneumatic = catalog.experiences.find(item => item.id === "EXP-PNEUMATIC-CYLINDER-004");
  const safetyGate = catalog.experiences.find(item => item.id === "EXP-SAFETY-GATE-005");
  const profinetLink = catalog.experiences.find(item => item.id === "EXP-PROFINET-LINK-006");
  const profinetDevice = catalog.experiences.find(item => item.id === "EXP-PROFINET-DEVICE-021");
  assert.equal(profinetDevice.editorialId, "EE-0021");
  assert.equal(profinetDevice.locales.es, "experiences/EXP-PROFINET-DEVICE-021.es.json");
  assert.equal(profinetDevice.locales.en, "experiences/EXP-PROFINET-DEVICE-021.en.json");
  const profinetIdentity = catalog.experiences.find(item => item.id === "EXP-PROFINET-DEVICE-022");
  assert.equal(profinetIdentity.editorialId, "EE-0022");
  assert.equal(profinetIdentity.locales.es, "experiences/EXP-PROFINET-DEVICE-022.es.json");
  assert.equal(profinetIdentity.locales.en, "experiences/EXP-PROFINET-DEVICE-022.en.json");
  const profibusStation = catalog.experiences.find(item => item.id === "EXP-PROFIBUS-STATION-023");
  assert.equal(profibusStation.editorialId, "EE-0023");
  assert.equal(profibusStation.locales.es, "experiences/EXP-PROFIBUS-STATION-023.es.json");
  assert.equal(profibusStation.locales.en, "experiences/EXP-PROFIBUS-STATION-023.en.json");
  const profibusTermination = catalog.experiences.find(item => item.id === "EXP-PROFIBUS-TERMINATION-024");
  assert.equal(profibusTermination.editorialId, "EE-0024");
  assert.equal(profibusTermination.locales.es, "experiences/EXP-PROFIBUS-TERMINATION-024.es.json");
  assert.equal(profibusTermination.locales.en, "experiences/EXP-PROFIBUS-TERMINATION-024.en.json");
  const modbusRtu = catalog.experiences.find(item => item.id === "EXP-MODBUS-RTU-025");
  assert.equal(modbusRtu.editorialId, "EE-0025");
  assert.equal(modbusRtu.locales.es, "experiences/EXP-MODBUS-RTU-025.es.json");
  assert.equal(modbusRtu.locales.en, "experiences/EXP-MODBUS-RTU-025.en.json");
  const modbusTcp = catalog.experiences.find(item => item.id === "EXP-MODBUS-TCP-026");
  assert.equal(modbusTcp.editorialId, "EE-0026");
  assert.equal(modbusTcp.locales.es, "experiences/EXP-MODBUS-TCP-026.es.json");
  assert.equal(modbusTcp.locales.en, "experiences/EXP-MODBUS-TCP-026.en.json");
  const graphSequence = catalog.experiences.find(item => item.id === "EXP-GRAPH-SEQUENCE-007");
  const ioLinkDevice = catalog.experiences.find(item => item.id === "EXP-IOLINK-DEVICE-008");
  const hmiState = catalog.experiences.find(item => item.id === "EXP-HMI-STATE-009");
  const distanceWindow = catalog.experiences.find(item => item.id === "EXP-SICK-DISTANCE-015");
  const thermocouple = catalog.experiences.find(item => item.id === "EXP-THERMOCOUPLE-POLARITY-016");
  assert.equal(remaining.id, "EXP-SENSOR-SIGNAL-001");
  assert.equal(remaining.editorialId, "EE-0001");
  assert.equal(remaining.access, "free");
  assert.equal(remaining.locales.es, "experiences/EXP-SENSOR-SIGNAL-001.es.json");
  assert.equal(remaining.locales.en, "experiences/EXP-SENSOR-SIGNAL-001.en.json");
  assert.equal(intermittent.editorialId, "EE-0002");
  assert.equal(intermittent.locales.es, "experiences/EXP-SENSOR-INTERMITTENT-002.es.json");
  assert.equal(intermittent.locales.en, "experiences/EXP-SENSOR-INTERMITTENT-002.en.json");
  assert.equal(drive.editorialId, "EE-0003");
  assert.equal(drive.locales.es, "experiences/EXP-VFD-AUTHORITY-003.es.json");
  assert.equal(drive.locales.en, "experiences/EXP-VFD-AUTHORITY-003.en.json");
  assert.equal(pneumatic.editorialId, "EE-0004");
  assert.equal(pneumatic.locales.es, "experiences/EXP-PNEUMATIC-CYLINDER-004.es.json");
  assert.equal(pneumatic.locales.en, "experiences/EXP-PNEUMATIC-CYLINDER-004.en.json");
  assert.equal(safetyGate.editorialId, "EE-0005");
  assert.equal(safetyGate.locales.es, "experiences/EXP-SAFETY-GATE-005.es.json");
  assert.equal(safetyGate.locales.en, "experiences/EXP-SAFETY-GATE-005.en.json");
  assert.equal(profinetLink.editorialId, "EE-0006");
  assert.equal(profinetLink.locales.es, "experiences/EXP-PROFINET-LINK-006.es.json");
  assert.equal(profinetLink.locales.en, "experiences/EXP-PROFINET-LINK-006.en.json");
  assert.equal(graphSequence.editorialId, "EE-0007");
  assert.equal(graphSequence.locales.es, "experiences/EXP-GRAPH-SEQUENCE-007.es.json");
  assert.equal(graphSequence.locales.en, "experiences/EXP-GRAPH-SEQUENCE-007.en.json");
  assert.equal(ioLinkDevice.editorialId, "EE-0008");
  assert.equal(ioLinkDevice.locales.es, "experiences/EXP-IOLINK-DEVICE-008.es.json");
  assert.equal(ioLinkDevice.locales.en, "experiences/EXP-IOLINK-DEVICE-008.en.json");
  assert.equal(hmiState.editorialId, "EE-0009");
  assert.equal(hmiState.locales.es, "experiences/EXP-HMI-STATE-009.es.json");
  assert.equal(hmiState.locales.en, "experiences/EXP-HMI-STATE-009.en.json");
  assert.equal(distanceWindow.editorialId, "EE-0015");
  assert.equal(distanceWindow.locales.es, "experiences/EXP-SICK-DISTANCE-015.es.json");
  assert.equal(distanceWindow.locales.en, "experiences/EXP-SICK-DISTANCE-015.en.json");
  assert.equal(thermocouple.editorialId, "EE-0016");
  assert.equal(thermocouple.locales.es, "experiences/EXP-THERMOCOUPLE-POLARITY-016.es.json");
  assert.equal(thermocouple.locales.en, "experiences/EXP-THERMOCOUPLE-POLARITY-016.en.json");
  assert.equal(catalog.environments.length, 4);
  assert.deepEqual(catalog.environments[0].hotspots, [
    { experienceEditorialId: "EE-0001", x: 8.6, y: 36.8 },
    { experienceEditorialId: "EE-0002", x: 24, y: 45.5 },
    { experienceEditorialId: "EE-0003", x: 88.5, y: 56.5 },
    { experienceEditorialId: "EE-0004", x: 44, y: 42 },
    { experienceEditorialId: "EE-0005", x: 52, y: 68 },
    { experienceEditorialId: "EE-0006", x: 61, y: 50 },
    { experienceEditorialId: "EE-0007", x: 82, y: 38 },
    { experienceEditorialId: "EE-0008", x: 68, y: 40 },
    { experienceEditorialId: "EE-0009", x: 81, y: 44 },
    { experienceEditorialId: "EE-0010", x: 50, y: 53 }
  ]);
  assert.deepEqual(catalog.environments[0].theory, {
    defaultLocale: "es",
    sectionIds: [
      "TH-01-ELECTRICAL-FOUNDATIONS", "TH-29-ELEC-SUPPLY-VOLTAGES",
      "TH-30-ELEC-OHM-AND-MEASUREMENT", "TH-31-DRAWING-TYPES",
      "TH-32-DRAWING-SHEET", "TH-33-DRAWING-CROSS-REFERENCES",
      "TH-16-PNEUMATIC-ENERGY", "TH-17-VALVES-ACTUATORS",
      "TH-18-PNEUMATIC-FLOW-CONTROL", "TH-34-PLC-HARDWARE-DIAGNOSTICS",
      "TH-35-PLC-WATCH-TABLE", "TH-25-SEQUENCE-STATE-CONTROL",
      "TH-02-PLC-INPUTS-OUTPUTS", "TH-03-INDUSTRIAL-SENSOR-WIRING",
      "TH-04-ELECTRICAL-MEASUREMENT", "TH-05-SENSOR-LANDSCAPE",
      "TH-06-PHOTOELECTRIC-SENSORS", "TH-07-SENSOR-ECOSYSTEM",
      "TH-08-INTERMITTENT-FAULTS", "TH-09-MOTORS",
      "TH-10-VARIABLE-FREQUENCY-DRIVES", "TH-11-INDUSTRIAL-COMMUNICATIONS",
      "TH-12-PROFINET-FUNDAMENTALS", "TH-13-COMMAND-STATE-FEEDBACK",
      "TH-14-CONTROL-AUTHORITY", "TH-15-SYSTEMATIC-TROUBLESHOOTING",
      "TH-19-ELECTRO-PNEUMATIC-DIAGNOSIS", "TH-20-MACHINE-SAFETY-FUNDAMENTALS",
      "TH-21-SAFETY-DEVICES-DUAL-CHANNELS", "TH-22-SAFETY-PLC-SAFE-FUNCTIONS",
      "TH-23-SAFETY-DIAGNOSIS-RESET", "TH-24-NETWORK-FAULT-BOUNDARY",
      "TH-26-IO-LINK-DEVICE-ARCHITECTURE", "TH-27-HMI-INFORMATION-ARCHITECTURE",
      "TH-28-SYSTEM-LEVEL-CAUSAL-TROUBLESHOOTING"
    ],
    locales: {
      es: "environments/ENV-001/theory.es.json",
      en: "environments/ENV-001/theory.en.json"
    }
  });
  assert.equal(catalog.environments[0].contractVersion, "2.0.0");
  assert.match(catalog.environments[0].presentation.description.es, /simula.*transporte industrial/i);
  assert.match(catalog.environments[0].presentation.description.en, /simulate.*industrial transport/i);
  assert.equal(catalog.environments[0].presentation.skills.es.length, 8);
  assert.equal(catalog.environments[0].presentation.skills.en.length, 8);
  assert.equal(catalog.environments[1].contractVersion, "2.0.0");
  const theoryEs = await readJson(path.join(generatedRoot, catalog.environments[0].theory.locales.es));
  const theoryEn = await readJson(path.join(generatedRoot, catalog.environments[0].theory.locales.en));
  assert.deepEqual(theoryEs.sections.map(item => item.id), theoryEn.sections.map(item => item.id));
  for (const [theory, groups] of [
    [theoryEs, ["Electricidad", "Planos", "Neumática", "Diagnóstico PLC"]],
    [theoryEn, ["Electricity", "Drawings", "Pneumatics", "PLC diagnostics"]]
  ]) {
    for (const [blockIndex, group] of groups.entries()) {
      for (let lesson = 0; lesson < 3; lesson++) {
        const section = theory.sections[blockIndex * 3 + lesson];
        assert.ok(section.title.startsWith(group + " " + (lesson + 1) + " · "));
        assert.ok(section.body.split("\n").filter(Boolean).length >= 3);
      }
    }
  }
  assert.equal(theoryEs.media.length, 18);
  assert.equal(theoryEn.media.length, theoryEs.media.length);
  const fundamentals = Array.from({ length: 12 }, (_, i) =>
    "TH-MEDIA-FUNDAMENTALS-" + String(i + 1).padStart(2, "0"));
  for (const theory of [theoryEs, theoryEn]) {
    assert.deepEqual(theory.sections.slice(0, 12).map(section => section.media_ids),
      fundamentals.map(id => [id]));
  }
  for (const [index, id] of fundamentals.entries()) {
    const es = theoryEs.media.find(media => media.id === id);
    const en = theoryEn.media.find(media => media.id === id);
    assert.ok(es?.alt && en?.alt && es.alt !== en.alt);
    assert.equal(es.src, en.src, "both locales share one image per lesson");
    const number = String(index + 1).padStart(2, "0");
    assert.equal(es.src, "environments/ENV-001/media/fundamentals-" + number + ".png");
    const bytes = await readFile(path.join(generatedRoot, es.src));
    assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  }
  await Promise.all(theoryEs.media.map(item => access(path.join(generatedRoot, item.src))));
  assert.equal(Object.hasOwn(catalog.environments[1], "theory"), true);
  const env002TheoryEs = await readJson(path.join(generatedRoot, catalog.environments[1].theory.locales.es));
  const env002TheoryEn = await readJson(path.join(generatedRoot, catalog.environments[1].theory.locales.en));
  assert.equal(env002TheoryEs.sections.length, 11);
  assert.deepEqual(catalog.environments[1].theory.sectionIds, env002TheoryEs.sections.map(section => section.id));
  assert.deepEqual(env002TheoryEs.sections.map(item => item.id), env002TheoryEn.sections.map(item => item.id));
  assert.equal(env002TheoryEs.media.length, 11);
  for (const [index, item] of env002TheoryEs.media.entries()) {
    const number = String(index + 1).padStart(2, "0");
    assert.equal(item.src, `environments/ENV-002/media/instrumentation-${number}.png`);
    assert.equal(item.src, env002TheoryEn.media[index].src);
    assert.notEqual(item.alt, env002TheoryEn.media[index].alt);
    await access(path.join(generatedRoot, item.src.replace(/\.png$/u, "-mobile.webp")));
  }
  assert.deepEqual(catalog.environments[1].hotspots, [
    { experienceEditorialId: "EE-0011", x: 75, y: 61 },
    { experienceEditorialId: "EE-0012", x: 52, y: 46 },
    { experienceEditorialId: "EE-0013", x: 31, y: 67 },
    { experienceEditorialId: "EE-0014", x: 65, y: 72 },
    { experienceEditorialId: "EE-0015", x: 45, y: 54 },
    { experienceEditorialId: "EE-0016", x: 84, y: 31 },
    { experienceEditorialId: "EE-0017", x: 18, y: 35 },
    { experienceEditorialId: "EE-0018", x: 67, y: 20 },
    { experienceEditorialId: "EE-0019", x: 37, y: 22 },
    { experienceEditorialId: "EE-0020", x: 56, y: 62 }
  ]);
  const env003 = catalog.environments[2];
  assert.equal(env003.id, "ENV-003");
  assert.equal(env003.contractVersion, "2.0.0");
  assert.equal(env003.title, "Industrial Communications & Networks");
  assert.equal(env003.presentation.title.es, "Comunicaciones y Redes Industriales");
  assert.match(env003.presentation.description.en, /connectivity.*data exchange.*simulated industrial networks/iu);
  assert.deepEqual(env003.hotspots, [
    { experienceEditorialId: "EE-0021", x: 56, y: 33 },
    { experienceEditorialId: "EE-0022", x: 42, y: 22 },
    { experienceEditorialId: "EE-0023", x: 20, y: 74 },
    { experienceEditorialId: "EE-0024", x: 7, y: 92 },
    { experienceEditorialId: "EE-0025", x: 68, y: 80 },
    { experienceEditorialId: "EE-0026", x: 52, y: 24 },
    { experienceEditorialId: "EE-0027", x: 76, y: 35 },
    { experienceEditorialId: "EE-0028", x: 31, y: 55 },
    { experienceEditorialId: "EE-0029", x: 89, y: 84 },
    { experienceEditorialId: "EE-0030", x: 90, y: 60 }
  ]);
  assert.deepEqual(env003.theory.sectionIds, [
    "TH-01-NET-PHYSICAL-MEDIA",
    "TH-02-NET-TOPOLOGIES",
    "TH-03-NET-ADDRESSING",
    "TH-04-NET-CYCLIC-EXCHANGE",
    "TH-05-NET-PROFINET-IDENTITY",
    "TH-06-NET-MODBUS-REGISTERS",
    "TH-07-NET-TAG-MAPPING",
    "TH-08-NET-OPCUA-NODES",
    "TH-09-NET-OPCUA-SUBSCRIPTIONS",
    "TH-10-NET-OPCUA-TIMESTAMPS",
    "TH-11-NET-LAYERED-DIAGNOSIS"
  ]);
  assert.deepEqual(env003.theory.locales, {
    es: "environments/ENV-003/theory.es.json",
    en: "environments/ENV-003/theory.en.json"
  });
  for (const environment of catalog.environments) {
    assert.equal(environment.capacity, 10);
    const expectedDimensions = environment.id === "ENV-003"
      ? { width: 1670, height: 942 }
      : { width: 1672, height: 941 };
    assert.equal(environment.width, expectedDimensions.width);
    assert.equal(environment.height, expectedDimensions.height);
    assert.equal(Object.hasOwn(environment, "summary"), false);
    assert.equal(Object.hasOwn(environment, "access"), false);
    assert.equal(Object.hasOwn(environment, "completed"), false);
    const generatedImage = path.join(generatedRoot, environment.background);
    const sourceImage = path.join(
      root,
      "content",
      "environments",
      `${environment.id}-${environment.slug}`,
      "media",
      path.basename(environment.background)
    );
    assert.equal(await sha256(generatedImage), await sha256(sourceImage));
  }
  const env003TheoryEs = await readJson(path.join(generatedRoot, "environments/ENV-003/theory.es.json"));
  const env003TheoryEn = await readJson(path.join(generatedRoot, "environments/ENV-003/theory.en.json"));
  assert.equal(env003TheoryEs.sections.length, 11);
  assert.equal(env003TheoryEs.media.length, 11);
  assert.deepEqual(env003TheoryEs.sections.map(item => item.id), env003TheoryEn.sections.map(item => item.id));
  assert.deepEqual(env003TheoryEn.media.map(item => item.src), env003TheoryEs.media.map(item => item.src));
  await Promise.all(env003TheoryEs.media.map(async (item, index) => {
    const number = String(index + 1).padStart(2, "0");
    assert.equal(item.src, `environments/ENV-003/media/networks-${number}.png`);
    assert.deepEqual(env003TheoryEs.sections[index].media_ids, [item.id]);
    assert.deepEqual(env003TheoryEn.sections[index].media_ids, [item.id]);
    assert.notEqual(env003TheoryEn.media[index].alt, item.alt);
    await access(path.join(generatedRoot, item.src));
    await access(path.join(generatedRoot, item.src.replace(/\.png$/u, "-mobile.webp")));
  }));
  assert.equal(catalog.experiences.some(item => item.editorialId === "EE-0909"), false);
  await access(path.join(
    root,
    "content",
    "experiences",
    "sensors",
    "EE-0009-photoelectric-sensor-misalignment",
    "experience.yaml"
  ));
  await assert.rejects(access(path.join(
    generatedRoot,
    "experiences",
    "EXP-SENSOR-PHOTOELECTRIC-009.es.json"
  )));
  await access(path.join(generatedRoot, remaining.locales.es));
  await access(path.join(generatedRoot, remaining.locales.en));
  await access(path.join(generatedRoot, intermittent.locales.es));
  await access(path.join(generatedRoot, intermittent.locales.en));
  await access(path.join(generatedRoot, drive.locales.es));
  await access(path.join(generatedRoot, drive.locales.en));
  await access(path.join(generatedRoot, graphSequence.locales.es));
  await access(path.join(generatedRoot, graphSequence.locales.en));
  await access(path.join(generatedRoot, ioLinkDevice.locales.es));
  await access(path.join(generatedRoot, ioLinkDevice.locales.en));
  await access(path.join(generatedRoot, hmiState.locales.es));
  await access(path.join(generatedRoot, hmiState.locales.en));
  await access(path.join(generatedRoot, thermocouple.locales.es));
  await access(path.join(generatedRoot, thermocouple.locales.en));
  await access(path.join(generatedRoot, flowLoop.locales.es));
  await access(path.join(generatedRoot, flowLoop.locales.en));
  await access(path.join(generatedRoot, levelReference.locales.es));
  await access(path.join(generatedRoot, levelReference.locales.en));
  await assert.rejects(access(path.join(generatedRoot, "media-source")));
  await access(path.join(generatedRoot, "player", "experiencePlayer.js"));
  await access(path.join(generatedRoot, "evaluation", "experienceEvaluator.js"));
});

test("ENV-004 preview keeps the approved original images and does not serve the ten archived originals", async t => {
  const root = await createRepository();
  t.after(() => rm(root, { recursive: true, force: true }));
  await packageExperienceEngine({ repositoryRoot: root, mode: "preview" });
  const generated = path.join(root, "Frontend", "generated", "experience-engine");
  const catalog = await readJson(path.join(generated, "catalog.json"));
  for (const [editorialId, archivedIds] of [
    ["EE-0039", ["002", "003", "004", "005", "006", "007"]],
    ["EE-0040", ["003", "004", "006", "007"]]
  ]) {
    const entry = catalog.experiences.find(candidate => candidate.editorialId === editorialId);
    for (const locale of ["es", "en"]) {
      const artifact = await readJson(path.join(generated, entry.locales[locale]));
      for (const suffix of archivedIds) {
        assert.ok(!artifact.public.visual.assets.some(asset => asset.id === `ART-${suffix}`));
        await assert.rejects(access(path.join(generated, "assets", entry.id,
          `${editorialId}_ART-${suffix}.png`)), { code: "ENOENT" });
      }
      const cover = artifact.public.visual.assets.find(asset => asset.id === artifact.public.visual.cover_asset_id);
      assert.equal(path.basename(cover.src), `${editorialId}_ART-001.png`);
      await access(path.join(generated, cover.src));
    }
  }
});

test("published browser files contain no reserved runtime data or authoring document", async t => {
  const root = await createRepository();
  t.after(() => rm(root, { recursive: true, force: true }));
  await packageExperienceEngine({ repositoryRoot: root, mode: "preview" });

  const generatedRoot = path.join(root, "Frontend", "generated", "experience-engine");
  const artifactText = await readFile(
    path.join(generatedRoot, "experiences", "EXP-SENSOR-SIGNAL-001.es.json"),
    "utf8"
  );
  const playerText = await readFile(path.join(generatedRoot, "player", "experiencePlayer.js"), "utf8");
  const evaluatorText = await readFile(path.join(generatedRoot, "evaluation", "experienceEvaluator.js"), "utf8");
  const browserPayload = `${artifactText}\n${playerText}\n${evaluatorText}`;

  assert.match(playerText, /\.\.\/evaluation\/experienceEvaluator\.js/);

  reservedTerms.forEach(term => assert.equal(browserPayload.includes(term), false, term));
  assert.equal(browserPayload.includes("contract_version"), false);
  assert.equal(browserPayload.includes("runtime_contract_version"), false);
  assert.equal(browserPayload.includes("technical_validation"), false);
});

test("packaging is deterministic and removes obsolete browser artifacts", async t => {
  const root = await createRepository();
  t.after(() => rm(root, { recursive: true, force: true }));
  const target = path.join(root, "Frontend", "generated", "experience-engine");

  const first = await packageExperienceEngine({ repositoryRoot: root, mode: "preview" });
  const firstCatalog = await readFile(path.join(target, "catalog.json"), "utf8");
  await writeFile(path.join(target, "obsolete.json"), "obsolete", "utf8");
  const second = await packageExperienceEngine({ repositoryRoot: root, mode: "preview" });
  const secondCatalog = await readFile(path.join(target, "catalog.json"), "utf8");

  assert.deepEqual(second, first);
  assert.equal(secondCatalog, firstCatalog);
  await assert.rejects(access(path.join(target, "obsolete.json")));
});

test("a validation failure preserves the previous generated package", async t => {
  const root = await createRepository();
  t.after(() => rm(root, { recursive: true, force: true }));
  const target = path.join(root, "Frontend", "generated", "experience-engine");
  await mkdir(target, { recursive: true });
  await writeFile(path.join(target, "sentinel.txt"), "preserve", "utf8");

  const source = path.join(root, "content", "environments", "ENV-001-automated-factory", "theory.yaml");
  const original = await readFile(source, "utf8");
  const invalid = original.replace(
    /version:\s*"[^"]+"/u,
    'version: "unsupported"'
  );
  assert.notEqual(invalid, original, "The Theory fixture version must be invalidated.");
  await writeFile(source, invalid, "utf8");

  await assert.rejects(
    packageExperienceEngine({ repositoryRoot: root, mode: "preview" })
  );
  assert.equal(await readFile(path.join(target, "sentinel.txt"), "utf8"), "preserve");
});

test("publish excludes technical-review experiences while preview includes them", async t => {
  const root = await createRepository();
  t.after(() => rm(root, { recursive: true, force: true }));
  const source = path.join(
    root,
    "content",
    "experiences",
    "sensors",
    "EE-0001-sensor-on-plc-input-off",
    "experience.yaml"
  );
  const authoring = (await readFile(source, "utf8"))
    .replace('  status: "published"', '  status: "technical_review"')
    .replace('    status: "pass"', '    status: "pass_with_warnings"');
  await writeFile(source, authoring, "utf8");

  await assert.rejects(
    packageExperienceEngine({ repositoryRoot: root, mode: "publish" }),
    /ENV-001.*EE-0001/s
  );
  // This fixture is testing the independent experience gate, so ENV-001
  // is returned to preview after the atomic published-ENV failure is proved.
  await setFixtureEnv001Preview(root);
  const publish = await packageExperienceEngine({ repositoryRoot: root, mode: "publish" });
  const preview = await packageExperienceEngine({ repositoryRoot: root, mode: "preview" });
  const catalog = await readJson(path.join(root, publish.output, "catalog.json"));

  assert.deepEqual(catalog.experiences.map(item => item.editorialId).sort(),
    publishedPracticeIds.filter(id => id !== "EE-0001"));
  assert.equal(publish.skipped.some(item => item.reason === "publication_state"), true);
  assert.deepEqual(preview.packaged, [...["EXP-BACNET-DEVICE-029", "EXP-CANOPEN-NODE-028", "EXP-ETHERCAT-SLAVE-027", "EXP-FLOW-LOOP-017", "EXP-GRAPH-SEQUENCE-007", "EXP-HMI-STATE-009", "EXP-IMPULSE-LAG-019", "EXP-INDUCTIVE-GAP-011", "EXP-IOLINK-DEVICE-008", "EXP-LEVEL-REFERENCE-018", "EXP-LOOP-COMPLIANCE-020", "EXP-MODBUS-RTU-025", "EXP-MODBUS-TCP-026", "EXP-MULTISYSTEM-JAM-010", "EXP-OPCUA-DATA-030", "EXP-PNEUMATIC-CYLINDER-004", "EXP-PNEUMATIC-CYLINDER-014", "EXP-PNEUMATIC-LINE-013", "EXP-PRESSURE-SCALING-012", "EXP-PROFIBUS-STATION-023", "EXP-PROFIBUS-TERMINATION-024", "EXP-PROFINET-DEVICE-021", "EXP-PROFINET-DEVICE-022", "EXP-PROFINET-LINK-006", "EXP-SAFETY-GATE-005", "EXP-SENSOR-INTERMITTENT-002", "EXP-SENSOR-SIGNAL-001", "EXP-SICK-DISTANCE-015", "EXP-THERMOCOUPLE-POLARITY-016", "EXP-VFD-AUTHORITY-003"], ...["EXP-CB-DIAG-044", "EXP-CB-DIAG-045", "EXP-CB-DIAG-046", "EXP-IC-DIAG-041", "EXP-IC-DIAG-042", "EXP-IC-DIAG-043"], ...["EXP-ELECTRICAL-SUPPLY-031", "EXP-ELECTRICAL-CONTACTOR-032", "EXP-ELECTRICAL-OVERLOAD-033", "EXP-ELECTRICAL-PHASE-034", "EXP-ELECTRICAL-PROTECTION-035", "EXP-ELECTRICAL-RETURN-036", "EXP-ELECTRICAL-CONTACT-037", "EXP-ELECTRICAL-ROTATION-038", "EXP-ELECTRICAL-DROP-039", "EXP-ELECTRICAL-INSULATION-040"]].sort());
  assert.deepEqual(preview.environments, ["ENV-001", "ENV-002", "ENV-003", "ENV-004"]);
  assert.deepEqual(publish.environments, publishedEnvironments.slice(1));
});

test("concurrent preview and publish builds keep separate complete catalogs", async t => {
  const root = await createRepository();
  t.after(() => rm(root, { recursive: true, force: true }));
  const [preview, publish] = await Promise.all([
    packageExperienceEngine({ repositoryRoot: root, mode: "preview" }),
    packageExperienceEngine({ repositoryRoot: root, mode: "publish" })
  ]);
  assert.equal(preview.output, "Frontend/generated/experience-engine");
  assert.equal(publish.output, ".build/experience-engine-publish");
  const previewCatalog = await readJson(path.join(root, preview.output, "catalog.json"));
  const publishCatalog = await readJson(path.join(root, publish.output, "catalog.json"));
  assert.equal(previewCatalog.mode, "preview");
  assert.equal(publishCatalog.mode, "publish");
  assert.deepEqual(previewCatalog.environments.map(item => item.id), publishedEnvironments);
  assert.deepEqual(publishCatalog.environments.map(item => item.id), publishedEnvironments);
  assert.equal(previewCatalog.experiences.length, 46);
  assert.deepEqual(publishCatalog.experiences.map(item => item.editorialId).sort(), publishedPracticeIds);
  assert.ok(publishCatalog.experiences.every(item => item.access === "free" && item.class === "practice"));
  for (const [i, env] of publishCatalog.environments.entries()) {
    assert.equal(env.lifecycle, "published");
    assert.equal(env.capacity, 10);
    assert.deepEqual(env.hotspots.map(item => item.experienceEditorialId).sort(),
      publishedPracticeIds.slice(i * 10, i * 10 + 10));
    for (const locale of ["es", "en"]) {
      await access(path.join(root, publish.output, env.theory.locales[locale]));
    }
  }
  for (const item of publishCatalog.experiences) {
    assert.deepEqual(Object.keys(item.locales).sort(), ["en", "es"]);
    for (const file of Object.values(item.locales)) {
      await access(path.join(root, publish.output, file));
    }
  }
  for (const item of previewCatalog.experiences) {
    for (const file of Object.values(item.locales ?? {})) {
      await access(path.join(root, preview.output, file));
    }
  }
});

test("Theory packaging copies only media referenced by canonical sections", async t => {
  const root = await createRepository();
  t.after(() => rm(root, { recursive: true, force: true }));
  const environmentRoot = path.join(root, "content", "environments", "ENV-001-automated-factory");
  await cp(path.join(environmentRoot, "media", "ENV-001-automated-factory.png"), path.join(environmentRoot, "media", "unused.png"));
  const theoryFile = path.join(environmentRoot, "theory.yaml");
  const source = await readFile(theoryFile, "utf8");
  await writeFile(theoryFile, source.replace("\nsections:", "\n  - id: \"TH-MEDIA-UNUSED\"\n    type: \"image\"\n    src: \"media/unused.png\"\n    alt: \"Unused declared media\"\n\nsections:"), "utf8");

  await packageExperienceEngine({ repositoryRoot: root, mode: "preview" });
  await assert.rejects(access(path.join(root, "Frontend", "generated", "experience-engine", "environments", "ENV-001", "media", "unused.png")));
});

test("catalog modes enforce the complete approved publication-state boundary", async t => {
  const scenarios = [
    { status: "technical_review", validation: "pass_with_warnings", preview: true, publish: false },
    { status: "approved", validation: "pass", preview: true, publish: false },
    { status: "published", validation: "pass", preview: true, publish: true },
    { status: "published", validation: "pass_with_warnings", preview: true, publish: false }
  ];

  for (const scenario of scenarios) {
    const root = await createRepository();
    t.after(() => rm(root, { recursive: true, force: true }));
    const source = path.join(
      root,
      "content",
      "experiences",
      "sensors",
      "EE-0001-sensor-on-plc-input-off",
      "experience.yaml"
    );
    const authoring = (await readFile(source, "utf8"))
      .replace('  status: "published"', `  status: "${scenario.status}"`)
      .replace('    status: "pass"', `    status: "${scenario.validation}"`);
    await writeFile(source, authoring, "utf8");

    await setFixtureEnv001Preview(root);
    const preview = await packageExperienceEngine({ repositoryRoot: root, mode: "preview" });
    const publish = await packageExperienceEngine({ repositoryRoot: root, mode: "publish" });
    assert.equal(
      preview.packaged.includes("EXP-SENSOR-SIGNAL-001"),
      scenario.preview,
      `preview/${scenario.status}/${scenario.validation}`
    );
    assert.equal(
      publish.packaged.includes("EXP-SENSOR-SIGNAL-001"),
      scenario.publish,
      `publish/${scenario.status}/${scenario.validation}`
    );
    // Avoid retaining several complete preview and publish trees at once.
    await rm(root, { recursive: true, force: true });
  }
});

test("duplicate identifiers fail and no legacy fallback is used", async t => {
  const root = await createRepository();
  t.after(() => rm(root, { recursive: true, force: true }));
  const source = path.join(
    root,
    "content",
    "experiences",
    "sensors",
    "EE-0001-sensor-on-plc-input-off"
  );
  await cp(
    source,
    path.join(root, "content", "experiences", "sensors", "EE-9999-duplicate-package"),
    { recursive: true }
  );

  await assert.rejects(
    packageExperienceEngine({ repositoryRoot: root, mode: "preview" }),
    /Duplicate experience identifier/
  );
  await rm(path.join(root, "content", "experiences"), { recursive: true, force: true });
  await assert.rejects(packageExperienceEngine({ repositoryRoot: root, mode: "preview" }));
});
