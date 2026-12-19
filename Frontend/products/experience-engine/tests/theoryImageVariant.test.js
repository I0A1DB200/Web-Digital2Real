import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { mobileTheoryImage } from "../components/theoryImageVariant.js";

const media = new URL("../../../../content/environments/ENV-001-automated-factory/", import.meta.url);

test("only the 12 approved ENV-001 plates have smaller WebP variants", async () => {
  for (let index = 1; index <= 12; index += 1) {
    const original = `media/fundamentals-${String(index).padStart(2, "0")}.png`;
    const variant = mobileTheoryImage("ENV-001", original);
    const [png, webp] = await Promise.all([original, variant].map(file => readFile(new URL(file, media))));
    assert.equal(webp.toString("ascii", 8, 16), "WEBPVP8L");
    assert.ok(webp.length < png.length, variant);
  }
  assert.equal(mobileTheoryImage("ENV-002", "media/fundamentals-03.png"), null);
  for (const filename of ["media/fundamentals-13.png", "media/theory-01.png", "../media/fundamentals-01.png"]) {
    assert.equal(mobileTheoryImage("ENV-001", filename), null);
  }
});

test("all eleven ENV-002 plates have approved, smaller mobile companion files", async () => {
  const root = new URL("../../../../content/environments/ENV-002-field-instrumentation/", import.meta.url);
  for (let index = 1; index <= 11; index += 1) {
    const original = `media/instrumentation-${String(index).padStart(2, "0")}.png`;
    const variant = mobileTheoryImage("ENV-002", original);
    const [desktop, phone] = await Promise.all([original, variant].map(file => readFile(new URL(file, root))));
    assert.equal(phone.toString("ascii", 8, 12), "WEBP");
    assert.ok(phone.length < desktop.length, variant);
  }
  for (const source of ["media/instrumentation-12.png", "media/instrumentation-02-mobile.webp", "../media/instrumentation-01.png"]) {
    assert.equal(mobileTheoryImage("ENV-002", source), null);
  }
});

test("ENV-003 uses 11 smaller WebP variants without changing unrelated media", async () => {
  const root = new URL("../../../../content/environments/ENV-003-industrial-communications-networks/", import.meta.url);
  for (let i = 1; i <= 11; i += 1) {
    const original = `media/networks-${String(i).padStart(2, "0")}.png`;
    const variant = mobileTheoryImage("ENV-003", original);
    const [desktop, phone] = await Promise.all([original, variant].map(file => readFile(new URL(file, root))));
    assert.equal(phone.toString("ascii", 8, 12), "WEBP");
    assert.ok(phone.length < desktop.length, variant);
  }
  for (const file of ["media/networks-12.png", "../media/networks-03.png", "media/instrumentation-01.png"]) {
    assert.equal(mobileTheoryImage("ENV-003", file), null);
  }
});
