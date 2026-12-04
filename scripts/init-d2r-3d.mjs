import { cp, mkdir, readFile, realpath, writeFile } from "node:fs/promises";
import { resolve, join, relative, dirname, basename, isAbsolute, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const target = process.argv[2];
if (!target) throw new Error("Usage: node scripts/init-d2r-3d.mjs <new-directory>");
const requested = resolve(target);
const destination = join(await realpath(dirname(requested)), basename(requested));
const publishedRoot = await realpath(join(root, "Frontend"));
const publishedPath = relative(publishedRoot, destination);
if (!publishedPath || (!isAbsolute(publishedPath) && !publishedPath.startsWith(".." + sep) && publishedPath !== "..")) {
  throw new Error("Generate M0 projects outside the Pages publication root (Frontend).");
}
const id = basename(destination);
if (!/^[a-z][a-z0-9-]*$/.test(id)) throw new Error("Use a lowercase, hyphenated project directory name.");
await mkdir(destination);
for (const key of ["requirements", "scene", "simulation", "hardware", "electrical", "pneumatic", "mechanical",
  "plc/OB", "plc/FB", "plc/FC", "plc/DB", "plc/UDT", "plc/tags", "hmi", "networks",
  "diagnostics", "references", "documentation", "commissioning", "locales", "tests"]) {
  await mkdir(join(destination, key), { recursive: true });
}
const template = join(root, "docs/templates/d2r-3d");
const manifest = await readFile(join(template, "manifest.yaml"), "utf8");
await writeFile(join(destination, "manifest.yaml"), manifest.replace("id: example-machine", `id: ${id}`), { flag: "wx" });
await cp(join(template, "acceptance.json"), join(destination, "acceptance.json"));
await cp(join(template, "README.md"), join(destination, "README.md"));
const adapter = join(destination, "simulation/adapter.mjs");
const framework = relative(dirname(adapter), join(root, "Frontend/simulators/framework/contract.js")).replaceAll("\\", "/");
const adapterTemplate = await readFile(join(template, "adapter.mjs"), "utf8");
await writeFile(adapter, adapterTemplate
  .replace("../../../Frontend/simulators/framework/contract.js", framework)
  .replace('id: "example-machine"', `id: "${id}"`), { flag: "wx" });
const project = join(destination, "references/project.mjs");
const graphRelative = relative(dirname(project), join(root, "Frontend/simulators/framework/engineering.js"));
await writeFile(project, `import { engineeringGraph } from ${JSON.stringify(graphRelative.startsWith(".") ? graphRelative : "./" + graphRelative)};
export const project = { nodes: [], edges: [] };
export const validateProject = adapter => engineeringGraph(project, adapter.signalIds, adapter.entityIds);
`, { flag: "wx" });
const hardware = join(destination, "hardware/design.mjs");
const hardwareTemplate = await readFile(join(template, "hardware-design.mjs"), "utf8");
const hardwareFramework = relative(dirname(hardware), join(root, "Frontend/simulators/framework")).replaceAll("\\", "/");
await writeFile(hardware, hardwareTemplate.replaceAll("../../../Frontend/simulators/framework", hardwareFramework), { flag: "wx" });
const software = join(destination, "software/project.mjs");
await mkdir(dirname(software));
const softwareTemplate = await readFile(join(template, "software-project.mjs"), "utf8");
const softwareFramework = relative(dirname(software), join(root, "Frontend/simulators/framework")).replaceAll("\\", "/");
await writeFile(software, softwareTemplate.replaceAll("../../../Frontend/simulators/framework", softwareFramework), { flag: "wx" });
const dossier = join(destination, "documentation/engineering-project.mjs");
const dossierTemplate = await readFile(join(template, "engineering-project.mjs"), "utf8");
const dossierFramework = relative(dirname(dossier), join(root, "Frontend/simulators/framework")).replaceAll("\\", "/");
await writeFile(dossier, dossierTemplate.replaceAll("../../../Frontend/simulators/framework", dossierFramework), { flag: "wx" });
const chapterTemplate = await readFile(join(template, "chapter-source.mjs"), "utf8");
await writeFile(join(destination, "documentation/chapter-source.mjs"),
  chapterTemplate.replaceAll("../../../Frontend/simulators/framework", dossierFramework), { flag: "wx" });
await cp(join(template, "documentation-plan.json"), join(destination, "documentation/plan.json"));
const diagnosticTemplate = await readFile(join(template, "diagnostic-project.mjs"), "utf8");
const diagnosticFile = join(destination, "diagnostics/project.mjs");
const diagnosticFramework = relative(dirname(diagnosticFile), join(root, "Frontend/simulators/framework")).replaceAll("\\", "/");
await writeFile(diagnosticFile, diagnosticTemplate.replaceAll("../../../Frontend/simulators/framework", diagnosticFramework), { flag: "wx" });
const workspace = await readFile(join(template, "workspace.mjs"), "utf8");
const workspaceFramework = relative(destination, join(root, "Frontend/simulators/framework")).replaceAll("\\", "/");
await writeFile(join(destination, "workspace.mjs"),
  workspace.replaceAll("../../../Frontend/simulators/framework", workspaceFramework), { flag: "wx" });
const launcher = await readFile(join(template, "workspace.html"), "utf8");
await writeFile(join(destination, "workspace.html"), launcher
  .replace("../../../Frontend/simulators/framework", workspaceFramework)
  .replace("./adapter.mjs", "./simulation/adapter.mjs"), { flag: "wx" });
