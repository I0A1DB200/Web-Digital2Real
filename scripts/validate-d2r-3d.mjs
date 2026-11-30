import { createHash } from "node:crypto";
import { readFile, access } from "node:fs/promises";
import { validateManifest } from "../Frontend/simulators/framework/contract.js";
import { threeVersion } from "../Frontend/simulators/framework/three.js";
import inspection from "../Frontend/simulators/d2r-inspection-cell/manifest.js";
import cobot from "../Frontend/simulators/cobot/manifest.js";

const root = new URL("../Frontend/simulators/", import.meta.url);
const errors = [];
const vendor = new URL(`d2r-inspection-cell/vendor/three-${threeVersion}/`, root);
const digest = createHash("sha256").update(await readFile(new URL("three.module.min.js", vendor))).digest("hex");
if (digest !== "6c2bfdf07626404916f34aef8cf57992926d849526bc6eb4556da96a3ba4e78c") errors.push("Three.js checksum mismatch");
await access(new URL("LICENSE.md", vendor));
for (const [path, manifest] of [["d2r-inspection-cell", inspection], ["cobot", cobot]]) {
  errors.push(...validateManifest(manifest).map(error => `${path}: ${error}`));
  const html = await readFile(new URL(`${path}/index.html`, root), "utf8");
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
  console.log(`D2R 3D: 2 simulator manifests and local references validated (Three.js ${threeVersion})`);
}
