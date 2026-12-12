import assert from "node:assert/strict";
import test from "node:test";
import { corporateSeoPilotPages } from "../corporate-seo-pilot.mjs";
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
