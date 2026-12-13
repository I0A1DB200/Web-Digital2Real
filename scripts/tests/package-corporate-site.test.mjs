import assert from "node:assert/strict";
import test from "node:test";
import { assertCorporateCatalog, isPublicFrontendFile } from "../package-corporate-site.mjs";

test("corporate publication excludes disconnected, internal and generated preview files", () => {
  for (const file of ["index.html", "assets/brand/favicon.ico", "google79ed7c692a2c392c.html",
    "simulators/cobot/eng-r02/en/09.pdf", "simulators/d2r-inspection-cell/docs/engineering/00-BRIEF-CLIENTE.md"]) {
    assert.equal(isPublicFrontendFile(file), true, file);
  }
  for (const file of ["google-other.html", "generated/experience-engine/catalog.json", "components/tests/a.js",
    "components/.private.js", "plc/plc.html", "products/academy/core/signalRegistry.js",
    "assets/navigation/README.md", "assets/videos/demo.mp4", "simulators/cobot/private.pdf",
    "internal/README.md", "assets/brand/.env", "mi-d2r/index.html", "mi-d2r/account.bundle.js"]) {
    assert.equal(isPublicFrontendFile(file), false, file);
  }
});

test("corporate publication fails closed outside free publish practice", () => {
  const valid = { mode: "publish", experiences: [{ access: "free", class: "practice" }],
    environments: [{ lifecycle: "published" }] };
  assert.doesNotThrow(() => assertCorporateCatalog(valid));
  assert.throws(() => assertCorporateCatalog({ ...valid, mode: "preview" }), /publish catalog/);
  assert.throws(() => assertCorporateCatalog({ ...valid,
    experiences: [{ access: "premium", class: "practice" }] }), /publish catalog/);
  assert.throws(() => assertCorporateCatalog({ ...valid,
    experiences: [{ access: "free", class: "assessment" }] }), /publish catalog/);
  assert.throws(() => assertCorporateCatalog({ ...valid,
    environments: [{ lifecycle: "preview" }] }), /publish catalog/);
});
