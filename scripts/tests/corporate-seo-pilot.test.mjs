import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { addCorporateNotebookReferences, corporateSeoPilotPages, corporateSeoProductPages, writeCorporateSeoDiscovery } from "../corporate-seo-pilot.mjs";
import { getNotebook } from "../../content/notebooks/notebook.js";
import { parseRoute } from "../../Frontend/navigation/labRoutes.js";

const es = "es/diagnostico/opc-ua-scada-no-actualiza/";
const en = "en/diagnostics/opc-ua-scada-not-updating/";
const origin = "https://d2rautomation.com/";
const catalog = {
  mode: "publish",
  environments: [{ id: "ENV-003", lifecycle: "published", hotspots: [{ experienceEditorialId: "EE-0030" }] }],
  experiences: [{ id: "EXP-OPCUA-DATA-030", editorialId: "EE-0030", access: "free", class: "practice" }]
};

test("SEO pilot serves real bilingual HTML with separate and reciprocal metadata", () => {
  const pages = corporateSeoPilotPages(catalog);
  assert.deepEqual(pages.map(page => page.path), [es + "index.html", en + "index.html"]);
  for (const [i, { html }] of pages.entries()) {
    const own = i ? en : es;
    assert.ok(html.includes(`<html lang="${i ? "en" : "es"}">`));
    assert.ok(html.includes(`rel="canonical" href="${origin + own}"`));
    assert.ok(html.includes(`rel="alternate" hreflang="es" href="${origin + es}"`));
    assert.ok(html.includes(`rel="alternate" hreflang="en" href="${origin + en}"`));
    assert.match(html, /<meta name="description" content="[^"]+">/);
    assert.equal((html.match(/<h1>/g) ?? []).length, 1);
    assert.equal((html.match(/<li>/g) ?? []).length, 3);
    assert.doesNotMatch(html, /<script\b|on(?:click|load)=|MonitoringMode|SetMonitoringMode|PublishingEnabled/iu);
    assert.ok(html.includes(`href="/${i ? es : en}"`));
    const hash = html.match(/class="primary" href="\/(#[^"]+)"/u)[1];
    assert.deepEqual(parseRoute(hash), { view: "experience-lab", environmentId: "ENV-003", experienceId: "EXP-OPCUA-DATA-030" });
  }
});

test("SEO pilot stays absent if the case is private, missing or removed from its ENV", () => {
  for (const mutate of [
    c => { c.mode = "preview"; },
    c => { c.experiences.length = 0; },
    c => { c.experiences[0].access = "premium"; },
    c => { c.experiences[0].class = "assessment"; },
    c => { c.environments[0].lifecycle = "preview"; },
    c => { c.environments[0].hotspots.length = 0; }
  ]) {
    const c = structuredClone(catalog);
    mutate(c);
    assert.deepEqual(corporateSeoPilotPages(c), []);
  }
});

test("discovery files list only public canonical pages and remove the pilot if ineligible", async () => {
  const target = await mkdtemp(path.join(os.tmpdir(), "d2r-seo-"));
  try {
    await writeCorporateSeoDiscovery(target, corporateSeoPilotPages(catalog));
    const sitemap = await readFile(path.join(target, "sitemap.xml"), "utf8");
    const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/gu)].map(match => match[1]);
    assert.deepEqual(locations, [origin, origin + es, origin + en]);
    assert.match(sitemap, /xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9"/u);
    assert.equal(await readFile(path.join(target, "robots.txt"), "utf8"),
      "User-agent: *\nDisallow:\nSitemap: https://d2rautomation.com/sitemap.xml\n");
    await writeCorporateSeoDiscovery(target, corporateSeoPilotPages({ ...catalog, mode: "preview" }));
    const reduced = await readFile(path.join(target, "sitemap.xml"), "utf8");
    assert.deepEqual([...reduced.matchAll(/<loc>(.*?)<\/loc>/gu)].map(match => match[1]), [origin]);
  } finally {
    await rm(target, { recursive: true, force: true });
  }
});

function readNotebookReferences(html) {
  return JSON.parse(html.split('<script type="application/json" id="notebook-reference-data">')[1].split("</script>")[0]);
}

test("homepage stays unchanged while Notebook receives only eligible bilingual destinations", () => {
  const home = '<head><title>Approved title</title></head><body><div id="app"></div></body>';
  const augmented = addCorporateNotebookReferences(home, corporateSeoPilotPages(catalog));
  assert.equal(augmented.split("<body>")[1], home.split("<body>")[1]);
  assert.match(augmented, /<title>Approved title<\/title>/u);
  const links = readNotebookReferences(augmented);
  assert.deepEqual(links.es, { opcua: "/" + es });
  assert.deepEqual(links.en, { opcua: "/" + en });
  assert.equal(addCorporateNotebookReferences(home, []), home);
  assert.throws(() => addCorporateNotebookReferences(home.repeat(2), corporateSeoPilotPages(catalog)), /unique homepage/);
  const tricky = addCorporateNotebookReferences(home, [{ ...corporateSeoPilotPages(catalog)[0], title: "</script><aside>Test" }]);
  assert.doesNotMatch(tricky, /<aside>/u);
  assert.deepEqual(readNotebookReferences(tricky).es, { opcua: "/" + es });
  assert.throws(() => addCorporateNotebookReferences(home, [...corporateSeoPilotPages(catalog), corporateSeoPilotPages(catalog)[0]]), /Duplicate Notebook reference/);
});

test("four published environments and two allowlisted 3D entries generate 12 bilingual fichas", () => {
  const environments = ["ENV-001", "ENV-002", "ENV-003", "ENV-004"].map(id => ({
    id, lifecycle: "published", presentation: { title: { es: id + " ES", en: id + " EN" } }
  }));
  const files = ["simulators/d2r-inspection-cell/index.html", "simulators/cobot/index.html"];
  const pages = corporateSeoProductPages({ mode: "publish", environments }, files);
  assert.equal(pages.length, 12);
  assert.equal(new Set(pages.map(page => page.canonical)).size, 12);
  for (const page of pages) {
    const others = pages.filter(other => other.id === page.id);
    assert.deepEqual(others.map(other => other.lang), ["es", "en"]);
    const html = page.html;
    assert.ok(html.includes(`<html lang="${page.lang}">`));
    assert.ok(html.includes(`rel="canonical" href="${page.canonical}"`));
    for (const other of others) assert.ok(html.includes(`hreflang="${other.lang}" href="${other.canonical}"`));
    assert.equal((html.match(/<h1>/g) ?? []).length, 1);
    assert.equal((html.match(/<li>/g) ?? []).length, 3);
    const href = html.match(/class="primary" href="([^"]+)"/u)[1];
    if (page.id.startsWith("env-")) {
      assert.equal(parseRoute(href.slice(1)).environmentId, page.id.toUpperCase());
    } else assert.ok(files.includes(href.slice(1)));
    assert.doesNotMatch(html, /<script\b|mi\.d2rautomation/u);
  }
  assert.equal(corporateSeoProductPages({ mode: "publish", environments: [
    { ...environments[0], lifecycle: "preview" }, ...environments.slice(1)
  ] }, files.slice(1)).length, 8);
  assert.deepEqual(corporateSeoProductPages({ mode: "preview", environments }, files), []);
  const home = addCorporateNotebookReferences('<head></head><div id="app"></div>', pages);
  const links = readNotebookReferences(home);
  assert.equal(Object.keys(links.es).length, 6);
  assert.equal(Object.keys(links.en).length, 6);
  assert.equal(new Set([...Object.values(links.es), ...Object.values(links.en)]).size, 12);
});

test("all seven public references map to one native bilingual Notebook note each", () => {
  const environments = ["ENV-001", "ENV-002", "ENV-003", "ENV-004"].map(id => ({
    ...catalog.environments.find(env => env.id === id), id, lifecycle: "published",
    presentation: { title: { es: id + " ES", en: id + " EN" } }
  }));
  const full = { ...catalog, environments };
  const fullPages = [...corporateSeoPilotPages(full), ...corporateSeoProductPages(full,
    ["simulators/d2r-inspection-cell/index.html", "simulators/cobot/index.html"])];
  for (const locale of ["es", "en"]) {
    const notes = getNotebook(locale).filter(note => note.referenceId);
    const pages = fullPages.filter(page => page.lang === locale);
    assert.equal(notes.length, 7);
    assert.equal(new Set(notes.map(note => note.slug)).size, 7);
    assert.deepEqual(notes.map(note => note.referenceId).sort(), pages.map(page => page.id).sort());
    assert.ok(notes.every(note => note.locale === locale && note.coverImage && note.coverAlt));
  }
  assert.deepEqual(
    getNotebook("es").map(note => [note.id, note.slug]),
    getNotebook("en").map(note => [note.id, note.slug])
  );
});
