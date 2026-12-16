import test from "node:test";
import assert from "node:assert/strict";
import { corporateLegalPages } from "./corporate-legal-pages.mjs";

const notices = ["aviso-legal/index.html", "en/legal-notice/index.html"];
const policies = ["privacidad/index.html", "en/privacy/index.html"];
const robots = /<meta name="robots" content="([^"]+)">/g;

test("production applies noindex only to the two legal notices", () => {
  const pages = corporateLegalPages({
    production: true,
    environment: {
      D2R_LEGAL_TAX_ID: "00000000T",
      D2R_LEGAL_POSTAL_ADDRESS: "Calle de la Maqueta, 0, Ciudad Imaginaria",
    },
  });
  assert.equal(Object.keys(pages).length, 4);
  for (const route of notices) {
    const html = pages[route];
    assert.deepEqual([...html.matchAll(robots)].map(match => match[1]), ["noindex"]);
    assert.match(html, /00000000T/);
    assert.match(html, /Calle de la Maqueta/);
    assert.match(html, /mailto:hello@d2rautomation\.com/);
    assert.match(html, /rel="canonical"/);
  }
  for (const route of policies) assert.deepEqual([...pages[route].matchAll(robots)], []);
});

test("preview retains noindex,nofollow on all four legal pages", () => {
  for (const html of Object.values(corporateLegalPages())) {
    assert.deepEqual([...html.matchAll(robots)].map(match => match[1]), ["noindex,nofollow"]);
  }
});
