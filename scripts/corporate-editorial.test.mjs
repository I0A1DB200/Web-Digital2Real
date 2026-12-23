import test from "node:test";
import assert from "node:assert/strict";
import { corporateLegalPages } from "./corporate-legal-pages.mjs";

test("the public editorial notices omit private identification in both languages", () => {
  const pages = corporateLegalPages({ production: true, environment: { D2R_LEGAL_EDITION: "editorial" } });
  assert.equal(Object.keys(pages).length, 4);
  for (const html of Object.values(pages)) {
    assert.match(html, /mailto:hello@d2rautomation\.com/u);
    assert.doesNotMatch(html, /Spanish tax ID|<strong>NIF:|<strong>(?:Address|Domicilio):|postal address is listed|domicilio del titular figura|noindex|SOLO-QA-SIN-VALIDEZ/u);
  }
});

test("editorial publication rejects identification secrets, and standard production still requires them", () => {
  for (const key of ["D2R_LEGAL_TAX_ID", "D2R_LEGAL_POSTAL_ADDRESS"]) {
    assert.throws(() => corporateLegalPages({ production: true, environment: { D2R_LEGAL_EDITION: "editorial", [key]: "synthetic" } }), /must not receive/u);
  }
  assert.throws(() => corporateLegalPages({ production: true }), /missing or invalid/u);
});
