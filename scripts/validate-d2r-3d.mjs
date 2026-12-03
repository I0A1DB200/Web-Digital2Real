import { chapterSource } from "../Frontend/simulators/framework/engineering-r02.js";
import { parseExperienceYaml } from "../experience-engine/adapter/yamlExperienceAdapter.js";
import { scenarios, scenarioRoute } from "../Frontend/simulators/framework/diagnostic-scenarios.js";
import { withDiagnosticCases } from "../Frontend/simulators/framework/diagnostics.js";
import { makeEngineeringDossier, originalDrawingFiles, traceCoverage, validateEngineeringDossier, withEngineeringDossier } from "../Frontend/simulators/framework/engineering-dossier.js";
import { engRevision } from "../Frontend/simulators/framework/engineering-drawings.js";
import inspectionEng from "../Frontend/simulators/d2r-inspection-cell/eng-spec.js";
import cobotEng from "../Frontend/simulators/cobot/eng-spec.js";
import { makeSoftwareProject, validateSoftwareProject, withSoftwareProject } from "../Frontend/simulators/framework/software.js";
import inspectionSW from "../Frontend/simulators/d2r-inspection-cell/sw-sources.js";
import cobotSW from "../Frontend/simulators/cobot/sw-sources.js";
import inspectionSpec from "../Frontend/simulators/d2r-inspection-cell/sw-project.js";
import cobotSpec from "../Frontend/simulators/cobot/sw-project.js";
import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import { validateManifest } from "../Frontend/simulators/framework/contract.js";
import { threeVersion } from "../Frontend/simulators/framework/three.js";
import inspection from "../Frontend/simulators/d2r-inspection-cell/manifest.js";
import cobot from "../Frontend/simulators/cobot/manifest.js";

import { validateHardwareDesign, withHardwareDesign } from "../Frontend/simulators/framework/hardware-design.js";
import { hardwareDesign as inspectionHardware } from "../Frontend/simulators/d2r-inspection-cell/hardware-design.js";
import { hardwareDesign as cobotHardware } from "../Frontend/simulators/cobot/hardware-design.js";
import { engineeringGraph } from "../Frontend/simulators/framework/engineering.js";
import { project as inspectionProject } from "../Frontend/simulators/d2r-inspection-cell/project.js";
import { layoutDrawing, project as cobotProject } from "../Frontend/simulators/cobot/project.js";
import inspectionSources from "../Frontend/simulators/d2r-inspection-cell/sources.js";
import cobotSources from "../Frontend/simulators/cobot/sources.js";
import { getNotebook } from "../Frontend/generated/notebooks/notebook.js";

const exportR02 = process.argv.includes("--export-eng-r02");
const root = new URL("../Frontend/simulators/", import.meta.url);
const errors = [];
const vendor = new URL(`d2r-inspection-cell/vendor/three-${threeVersion}/`, root);
const digest = createHash("sha256").update(await readFile(new URL("three.module.min.js", vendor))).digest("hex");
if (digest !== "6c2bfdf07626404916f34aef8cf57992926d849526bc6eb4556da96a3ba4e78c") errors.push("Three.js checksum mismatch");
await access(new URL("LICENSE.md", vendor));
const publish = process.argv.includes("--mode=publish");
const releaseSite = process.argv.includes("--mode=release-site");
const catalog = JSON.parse(await readFile(new URL(publish ? "../../.build/experience-engine-publish/catalog.json" :
  "../generated/experience-engine/catalog.json", root), "utf8"));
const referenceCatalog = publish ? JSON.parse(await readFile(new URL("../generated/experience-engine/catalog.json", root), "utf8")) : catalog;
const engineering = { "d2r-inspection-cell": inspectionEng, cobot: cobotEng };
const software = { "d2r-inspection-cell": [inspectionSW, inspectionSpec], cobot: [cobotSW, cobotSpec] };
const projects = [["d2r-inspection-cell", inspection, inspectionProject, inspectionSources, 1, inspectionHardware], ["cobot", cobot, cobotProject, cobotSources, 24, cobotHardware]];
for (const [path, manifest, project, sources, sourceCount, design] of projects) {
  errors.push(...validateManifest(manifest).map(error => `${path}: ${error}`));
  if (manifest.hardwareRevision !== design.revision) errors.push(`${path}: hardware revision mismatch`);
  const html = await readFile(new URL(`${path}/index.html`, root), "utf8");
  const signalPattern = manifest.model === "trace-replay" ? /\btag:'([^']+)'/g :
    /\['[^']*','((?:DI_|DO_|DB_|Vision|Inspection|Safety)[^']*)'(?:,|\])/g;
  const scenePattern = manifest.model === "trace-replay" ? /registerVisualTarget\('([^']+)'/g : /sensorBeacon\('([^']+)'/g;
  const ids = pattern => [...html.matchAll(pattern)].map(match => match[1]);
  try {
    for (const [, file] of originalDrawingFiles(design, path === "cobot" ? [layoutDrawing] : [])) {
      if (!(await readFile(new URL(`${path}/${file}`, root), "utf8")).includes("<svg")) {
        errors.push(`${path}: invalid original drawing ${file}`);
      }
    }
    const signals = ids(signalPattern);
    const scene = ids(scenePattern).map(id => "3d:" + id);
    const blocks = project.nodes.filter(node => node.kind === "software").map(node => node.id);
    errors.push(...validateHardwareDesign(design, { signals, scene, blocks }).map(error => `${path}: ${error}`));
    const [swSources, spec] = software[path];
    const signalDefinitions = signals.map(id => ({ id, type: "", origin: "simulated" }));
    const sw = makeSoftwareProject({ design, sources: swSources, historical: sources, spec, signals: signalDefinitions });
    if (manifest.softwareRevision !== sw.revision) errors.push(`${path}: software revision mismatch`);
    errors.push(...validateSoftwareProject(sw).map(error => `${path}: ${error}`));
    const baseline = withSoftwareProject(withHardwareDesign(project, design), sw);
    engineeringGraph(baseline, signals, scene);
    const dossier = makeEngineeringDossier(engineering[path], design, sw);
    if (dossier.spec.development?.length !== dossier.chapters.length ||
        dossier.spec.development.some(section => !section.es?.trim() || !section.en?.trim())) {
      errors.push(`${path}: every chapter requires bilingual technical application and review content`);
    }
    if (manifest.engineeringRevision !== engRevision) errors.push(`${path}: engineering revision mismatch`);
    const machine = path.startsWith("d2r") ? "IC" : "CB";
    const integrated = withDiagnosticCases(withEngineeringDossier(baseline, dossier), machine);
    if (manifest.diagnosticRevision !== "DIAG-R01") errors.push(`${path}: diagnostic revision mismatch`);
    const cases = scenarios.filter(item => item.machine === machine);
    if (cases.length !== 3 || new Set(cases.map(item => item.id)).size !== cases.length) {
      errors.push(`${path}: incorrect case inventory`);
    }
    for (const item of cases) {
      const number = Number(item.experience.split("-").at(-1));
      const authoring = new URL(`../content/experiences/simulator-diagnostics/EE-${String(number).padStart(4, "0")}-${item.id.toLowerCase()}/experience.yaml`, import.meta.url);
      const source = parseExperienceYaml(await readFile(authoring, "utf8"));
      const itemKeys = ["id", "machine", "experience", "revision", "title", "symptom", "snapshot", "refs"];
      if (Object.keys(item).some(key => !itemKeys.includes(key)) || item.revision !== manifest.diagnosticRevision ||
          source.metadata.id !== item.experience || source.metadata.access !== "free" || source.metadata.class !== "practice" ||
          !source.private.fault_model.recovery_conditions.length ||
          !signals.includes(item.snapshot.signal) || !item.title.es || !item.title.en || !item.symptom.es || !item.symptom.en ||
          !scenarioRoute(item).endsWith(item.id)) errors.push(`${path}: invalid DIAG-R01 case ${item.id}`);
      const projected = catalog.experiences.find(candidate => candidate.id === item.experience);
      const eligible = source.metadata.status === "published" && source.private.technical_validation.status === "pass";
      if (Boolean(projected) !== (publish || releaseSite ? eligible : true)) errors.push(`${path}: incorrect case eligibility ${item.id}`);
      if (projected && (projected.access !== "free" || !projected.locales?.es || !projected.locales?.en)) {
        errors.push(`${path}: incompatible projected case ${item.id}`);
      }
    }
    const graph = engineeringGraph(integrated, signals, scene);
    const coverage = traceCoverage(integrated, graph, dossier);
    const pdfIndex = exportR02 ? null : JSON.parse(await readFile(new URL(`${path}/eng-r02/index.json`, root), "utf8"));
    for (const language of ["es", "en"]) {
      const folder = new URL(`${path}/eng-r02/${language}/`, root);
      if (exportR02) await mkdir(folder, { recursive: true });
      for (let index = 0; index < dossier.chapters.length; index++) {
        const name = String(index).padStart(2, "0");
        const md = new URL(name + ".md", folder);
        const source = chapterSource(dossier, index, language);
        if (exportR02) {
          await writeFile(md, source);
          continue;
        }
        const file = await readFile(new URL(name + ".pdf", folder));
        const digest = createHash("sha256").update(file).digest("hex");
        const entry = pdfIndex[language]?.[name];
        if (await readFile(md, "utf8") !== source || !file.subarray(0, 5).equals(Buffer.from("%PDF-")) ||
            entry?.bytes !== file.length || entry?.sha256 !== digest) errors.push(`${path}: ENG-R02 mismatch ${language}/${name}`);
      }
    }
    console.log(JSON.stringify({ machine, graphNodes: graph.byId.size, graphEdges: integrated.edges.length,
      diagnosticCases: cases.length, dossierCoverage: coverage.counts }));
    errors.push(...validateEngineeringDossier(dossier, integrated, signals, scene)
      .map(error => `${path}: ${error}`));
  } catch (error) {
    errors.push(`${path}: ${error.message}`);
  }
  if (Object.keys(sources).length !== sourceCount || Object.values(sources).some(source => !source.trim())) {
    errors.push(`${path}: canonical PLC source inventory mismatch`);
  }
  if (!html.includes("mountEngineeringShell(adapter") || html.includes('id="sidepanel"') || html.includes('class="work"')) {
    errors.push(`${path}: Workspace UI V1.0 entry point or legacy UI mismatch`);
  }
  for (const { links = [] } of withHardwareDesign(project, design).nodes) {
    for (const { href, title } of links) {
      if (!title?.es || !title?.en) errors.push(`${path}: missing bilingual link title`);
      const note = href.match(/#engineering-notes\/note\/(.+)$/);
      const experience = href.match(/#experience-lab\/env\/([^/]+)\/preview\/(.+)$/);
      if (note && ["es", "en"].some(lang => !getNotebook(lang).some(article => article.slug === note[1]))) {
        errors.push(`${path}: unknown Notebook destination ${href}`);
      }
      if (experience) {
        const item = referenceCatalog.experiences.find(entry => entry.id === experience[2]);
        const env = referenceCatalog.environments.find(entry => entry.id === experience[1]);
        if (!item || !env?.hotspots.some(hotspot => hotspot.experienceEditorialId === item.editorialId)) {
          errors.push(`${path}: unknown Experience destination ${href}`);
        }
      }
      if (!href.includes("#") && !href.startsWith("https://")) {
        try { await access(new URL(href, new URL(`${path}/`, root))); }
        catch { errors.push(`${path}: missing project file ${href}`); }
      }
    }
  }
  for (const relative of html.matchAll(/(?:from |href=)["']((?:\.\.?\/|docs\/)[^"'?#]+)(?:[?#][^"']*)?["']/g)) {
    try {
      await access(new URL(relative[1], new URL(`${path}/`, root)));
    } catch {
      errors.push(`${path}: missing ${relative[1]}`);
    }
  }
  if (html.includes("three@") || !html.includes("../framework/three.js")) {
    errors.push(`${path}: bypasses pinned Three.js loader`);
  }
}
if (inspection.id === cobot.id) errors.push("Duplicate machine ID");
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`D2R 3D: 2 simulator manifests, hardware, software, dossiers and scenarios validated (Three.js ${threeVersion})`);
}
