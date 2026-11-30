import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { ExperiencePlayer } from "../../experience-engine/player/experiencePlayer.js";
import { findScenario, scenarios, simulatorContext } from "../../Frontend/simulators/framework/diagnostic-scenarios.js";

test("3D scenario context contains only the initial snapshot and allowed references", () => {
  assert.equal(scenarios.length, 6);
  assert.equal(new Set(scenarios.map(item => item.experience)).size, 6);
  for (const scenario of scenarios) {
    assert.equal(findScenario(scenario.id), scenario);
    assert.deepEqual(Object.keys(scenario.snapshot).sort(), ["signal", "state", "value"]);
    assert.equal(simulatorContext(scenario, "es", "unexpected").includes("&ref="), false);
    assert.equal(new URL(simulatorContext(scenario, "en", scenario.refs[0]), "https://example.test/").searchParams.get("ref"), scenario.refs[0]);
  }
});

for (const scenario of scenarios) {
  for (const language of ["es", "en"]) {
    test(`${scenario.id} ${language} uses the canonical player for retry, evidence, completion and reset`, async () => {
      const file = new URL(`../../Frontend/generated/experience-engine/experiences/${scenario.experience}.${language}.json`, import.meta.url);
      const player = new ExperiencePlayer({ experience: JSON.parse(await readFile(file, "utf8")) });
      const starting = player.getSnapshot();
      player.start();
      player.continue();
      const stage = player.getState().currentStage;
      player.selectDecision(stage.decisions[0].id);
      assert.equal(player.getState().currentStage.id, stage.id);
      assert.equal(player.getState().unlockedEvidence.length, 0);
      assert.ok(player.getState().feedback.message);
      for (let index = 0; index < 4; index++) {
        const { decisions } = player.getState().currentStage;
        player.selectDecision(decisions[1 - index % 2].id);
        assert.ok(player.getState().unlockedEvidence.includes(`EVID-0${index + 2}`));
        if (player.getState().interaction === "result") player.continue();
      }
      assert.equal(player.getState().completionStatus, "completed");
      player.reset();
      assert.deepEqual(player.getSnapshot(), starting);
    });
  }
}

test("the unpublished third project registers a diagnostic case with shared engineering types", async () => {
  const { diagnosticProject } = await import("../../docs/templates/d2r-3d/diagnostic-project.mjs");
  const { engineeringGraph } = await import("../../Frontend/simulators/framework/engineering.js");
  const item = { id: "EX-DIAG-01", machine: "EXAMPLE", experience: "EXP-EXAMPLE-001", title: { es: "Ejemplo", en: "Example" }, refs: ["DI_Test"] };
  const graph = engineeringGraph(diagnosticProject({ nodes: [], edges: [] }, [item]), ["DI_Test"], []);
  assert.ok(graph.related("DI_Test").includes("scenario:EX-DIAG-01"));
  assert.equal(graph.relation("scenario:EX-DIAG-01", "experience:EXP-EXAMPLE-001").meaning, "delivers");
});
