import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFile, lstat, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { scenarios } from "../Frontend/simulators/framework/diagnostic-scenarios.js";

import { corporateLegalPages, writeCorporateLegalPages } from "./corporate-legal-pages.mjs";

import { addCorporateNotebookReferences, corporateSeoPilotPages, corporateSeoProductPages, writeCorporateSeoDiscovery, writeCorporateSeoPilot } from "./corporate-seo-pilot.mjs";

const scriptRoot = fileURLToPath(new URL("../", import.meta.url));
const diagnosticsPath = "simulators/framework/diagnostic-scenarios.js";
const extensions = new Set([".html", ".js", ".css", ".json", ".md", ".png", ".jpg",
  ".pdf", ".svg", ".webp", ".mp4", ".ico"]);
const publicTrees = [
  "assets/brand/", "assets/images/", "assets/navigation/", "components/", "styles/",
  "products/notebook/", "products/experience-engine/", "simulators/framework/",
  "simulators/cobot/", "simulators/d2r-inspection-cell/"
];
const publicFiles = new Set(["index.html", "app.js", "styles.css", "google79ed7c692a2c392c.html", "data/site.js",
  "data/locale.js", "data/notebookUi.js", "navigation/labRoutes.js"]);
const pdfPath = /^simulators\/(?:cobot|d2r-inspection-cell)\/eng-r02\/(?:es|en)\/0[0-9]\.pdf$/u;
const simulatorDocs = /^simulators\/(?:cobot|d2r-inspection-cell)\/(?:eng-r02\/(?:es|en)\/0[0-9]\.md|docs\/engineering\/)/u;
const vendorLicense = "simulators/d2r-inspection-cell/vendor/three-0.164.1/LICENSE.md";

export function isPublicFrontendFile(name) {
  if (name.split("/").some(part => part === "tests" || part.startsWith("."))) return false;
  if (!extensions.has(path.extname(name))) return false;
  if (name.endsWith(".pdf")) return pdfPath.test(name);
  if (name.endsWith(".md")) return name === vendorLicense || simulatorDocs.test(name);
  return publicFiles.has(name) || publicTrees.some(tree => name.startsWith(tree));
}

export function assertCorporateCatalog(catalog) {
  if (catalog.mode !== "publish" || !Array.isArray(catalog.experiences)
      || !Array.isArray(catalog.environments)
      || catalog.experiences.some(item => item.access !== "free" || item.class !== "practice")
      || catalog.environments.some(item => item.lifecycle !== "published")) {
    throw new Error("Corporate release requires the publish catalog: free practice and published environments only.");
  }
}

async function listFiles(directory, prefix = "") {
  const paths = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const name = prefix + entry.name;
    if (entry.isDirectory()) paths.push(...await listFiles(path.join(directory, entry.name), name + "/"));
    else if (entry.isFile()) paths.push(name);
    else throw new Error(`Unexpected non-file in corporate assembly: ${name}`);
  }
  return paths;
}

async function transfer(source, target, files) {
  for (const file of files) {
    if (!extensions.has(path.extname(file)) || file.split("/").some(part => part.startsWith("."))) {
      throw new Error(`Unexpected corporate generated asset: ${file}`);
    }
    await mkdir(path.dirname(path.join(target, file)), { recursive: true });
    await copyFile(path.join(source, file), path.join(target, file));
  }
}

export async function packageCorporateSite(repositoryRoot = scriptRoot, { production = false, environment = {} } = {}) {
  const root = path.resolve(repositoryRoot);
  const target = path.join(root, "_site");
  const frontend = path.join(root, "Frontend");
  const notebook = path.join(frontend, "generated/notebooks");
  const publish = path.join(root, ".build/experience-engine-publish");
  const catalog = JSON.parse(await readFile(path.join(publish, "catalog.json"), "utf8"));
  assertCorporateCatalog(catalog);
  const legalPages = corporateLegalPages({ production, environment, environmentProgress: catalog.environments.length > 0 });

  // The working preview is intentionally never copied. Only tracked files from approved
  // frontend surfaces plus freshly generated Notebook and publish outputs are staged.
  const tracked = execFileSync("git", ["ls-files", "-z", "--", "Frontend"], { cwd: root })
    .toString("utf8").split("\0").filter(Boolean).map(file => file.slice("Frontend/".length));
  const selected = tracked.filter(isPublicFrontendFile);
  for (const entry of ["index.html", "app.js", "styles.css", diagnosticsPath]) {
    if (!selected.includes(entry)) throw new Error(`Missing corporate entry point: ${entry}`);
  }
  for (const file of selected) {
    const info = await lstat(path.join(frontend, file));
    if (!info.isFile()) {
      throw new Error(`Unexpected frontend input: ${file}`);
    }
  }

  await rm(target, { recursive: true, force: true });
  await transfer(frontend, target, selected);
  await transfer(notebook, path.join(target, "generated/notebooks"), await listFiles(notebook));
  await transfer(publish, path.join(target, "generated/experience-engine"), await listFiles(publish));

  // Preserve the module API and nominal simulator operation; unapproved scenario descriptions,
  // signals and snapshots are not bundled in the corporate build.
  const publicIDs = new Set(catalog.experiences.map(item => item.id));
  const diagnosticSource = await readFile(path.join(frontend, diagnosticsPath), "utf8");
  const scenarioDeclaration = /^export const scenarios = \[[\s\S]*?^\];/mu;
  if (!scenarioDeclaration.test(diagnosticSource)) throw new Error("Unknown diagnostic scenario source format.");
  await writeFile(path.join(target, diagnosticsPath), diagnosticSource.replace(scenarioDeclaration,
    () => `export const scenarios = ${JSON.stringify(scenarios.filter(item => publicIDs.has(item.experience)), null, 2)};`));
  await writeCorporateLegalPages(target, legalPages);
  const seoPages = [...corporateSeoPilotPages(catalog), ...corporateSeoProductPages(catalog, selected)];
  if (new Set(seoPages.map(page => page.canonical)).size !== seoPages.length) {
    throw new Error("Duplicate public SEO URLs.");
  }
  if (seoPages.length) {
    const home = path.join(target, "index.html");
    await writeFile(home, addCorporateNotebookReferences(await readFile(home, "utf8"), seoPages));
  }
  await writeCorporateSeoPilot(target, seoPages);
  await writeCorporateSeoDiscovery(target, seoPages);
  await writeFile(path.join(target, ".nojekyll"), "");

  const files = (await listFiles(target)).sort();
  const size = (await Promise.all(files.map(file => stat(path.join(target, file))))).reduce((sum, item) => sum + item.size, 0);
  return {
    mode: catalog.mode, files: files.length, bytes: size, pdfs: files.filter(file => file.endsWith(".pdf")).length,
    experiences: [...publicIDs], environments: catalog.environments.map(item => item.id),
    diagnosticScenarios: scenarios.filter(item => publicIDs.has(item.experience)).length,
    catalogSha256: createHash("sha256").update(await readFile(path.join(target, "generated/experience-engine/catalog.json"))).digest("hex")
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const production = process.argv.includes("--production");
  const result = await packageCorporateSite(scriptRoot, { production, environment: process.env });
  console.log(production ? "Corporate Pages release artifact assembled." : JSON.stringify(result, null, 2));
}
