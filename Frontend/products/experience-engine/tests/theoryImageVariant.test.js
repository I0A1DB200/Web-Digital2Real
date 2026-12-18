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
