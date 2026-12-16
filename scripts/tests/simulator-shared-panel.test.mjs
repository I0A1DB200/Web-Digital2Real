import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = path => readFileSync(new URL("../../Frontend/simulators/" + path, import.meta.url), "utf8");
const simulators = [
  ["Inspection Cell", read("d2r-inspection-cell/index.html")],
  ["Cobot Palletizing", read("cobot/index.html")],
];

for (const [name, html] of simulators) {
  const panel = html.split("</template>", 1)[0];
  const machine = panel.match(/class="hmi-buttons">([\s\S]*?)<\/div>/)?.[1];
  test(name + " declares the same ordered machine commands and a separate simulation pause", () => {
    assert.ok(machine);
    assert.deepEqual([...machine.matchAll(/data-command="([^"]+)"/g)].map(match => match[1]),
      ["start", "stop", "reset", "auto"]);
    assert.equal([...panel.matchAll(/data-command="pause"/g)].length, 1);
    assert.match(html, /mountEngineeringShell\(adapter,/);
  });
  test(name + " exposes bilingual camera presets in the same order", () => {
    const presets = [...panel.matchAll(/data-camera="([^"]+)" data-title-es="([^"]+)" data-title-en="([^"]+)"/g)];
    assert.deepEqual(presets.map(match => match[1]), ["feed", "process", "outfeed", "equipment"]);
    assert.match(html, /cameraHome:/);
    assert.match(html, /cameraTechnical:/);
  });
}
