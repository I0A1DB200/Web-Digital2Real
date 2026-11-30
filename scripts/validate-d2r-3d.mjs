import { makeEngineeringDossier, validateEngineeringDossier, withEngineeringDossier } from "../Frontend/simulators/framework/engineering-dossier.js";
import { engRevision } from "../Frontend/simulators/framework/engineering-drawings.js";
import inspectionEng from "../Frontend/simulators/d2r-inspection-cell/eng-spec.js";
import cobotEng from "../Frontend/simulators/cobot/eng-spec.js";
import { makeSoftwareProject, validateSoftwareProject, withSoftwareProject } from "../Frontend/simulators/framework/software.js";
import inspectionSW from "../Frontend/simulators/d2r-inspection-cell/sw-sources.js";
import cobotSW from "../Frontend/simulators/cobot/sw-sources.js";
import inspectionSpec from "../Frontend/simulators/d2r-inspection-cell/sw-project.js";
import cobotSpec from "../Frontend/simulators/cobot/sw-project.js";
import { createHash } from "node:crypto";
import { readFile, access } from "node:fs/promises";
import { validateManifest } from "../Frontend/simulators/framework/contract.js";
import { threeVersion } from "../Frontend/simulators/framework/three.js";
import inspection from "../Frontend/simulators/d2r-inspection-cell/manifest.js";
import cobot from "../Frontend/simulators/cobot/manifest.js";

import { validateHardwareDesign, withHardwareDesign } from "../Frontend/simulators/framework/hardware-design.js";
import { hardwareDesign as inspectionHardware } from "../Frontend/simulators/d2r-inspection-cell/hardware-design.js";
import { hardwareDesign as cobotHardware } from "../Frontend/simulators/cobot/hardware-design.js";
import { engineeringGraph } from "../Frontend/simulators/framework/engineering.js";
import { project as inspectionProject } from "../Frontend/simulators/d2r-inspection-cell/project.js";
import { project as cobotProject } from "../Frontend/simulators/cobot/project.js";
import inspectionSources from "../Frontend/simulators/d2r-inspection-cell/sources.js";
import cobotSources from "../Frontend/simulators/cobot/sources.js";
import { getNotebook } from "../Frontend/generated/notebooks/notebook.js";

const root = new URL("../Frontend/simulators/", import.meta.url);
const errors = [];
const vendor = new URL(`d2r-inspection-cell/vendor/three-${threeVersion}/`, root);
const digest = createHash("sha256").update(await readFile(new URL("three.module.min.js", vendor))).digest("hex");
if (digest !== "6c2bfdf07626404916f34aef8cf57992926d849526bc6eb4556da96a3ba4e78c") errors.push("Three.js checksum mismatch");
await access(new URL("LICENSE.md", vendor));
const catalog = JSON.parse(await readFile(new URL("../generated/experience-engine/catalog.json", root), "utf8"));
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
    if (manifest.engineeringRevision !== engRevision) errors.push(`${path}: engineering revision mismatch`);
    errors.push(...validateEngineeringDossier(dossier, withEngineeringDossier(baseline, dossier), signals, scene)
      .map(error => `${path}: ${error}`));
  } catch (error) {
    errors.push(`${path}: ${error.message}`);
  }
  if (Object.keys(sources).length !== sourceCount || Object.values(sources).some(source => !source.trim())) {
    errors.push(`${path}: canonical PLC source inventory mismatch`);
  }
  const chapters = new Set([...project.nodes.map(node => node.id), ...ids(/data-document-link data-title-es="(\d\d)/g).map(id => "doc:" + id)]);
  for (let chapter = 0; chapter < 10; chapter++) {
    if (!chapters.has(`doc:${String(chapter).padStart(2, "0")}`)) errors.push(`${path}: missing dossier chapter ${chapter}`);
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
        const item = catalog.experiences.find(entry => entry.id === experience[2]);
        const env = catalog.environments.find(entry => entry.id === experience[1]);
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
  console.log(`D2R 3D: 2 simulator manifests, hardware, software and engineering dossiers validated (Three.js ${threeVersion})`);
}
