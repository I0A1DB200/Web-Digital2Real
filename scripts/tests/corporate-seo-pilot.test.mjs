import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { corporateSeoPilotPages, writeCorporateSeoDiscovery } from "../corporate-seo-pilot.mjs";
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
