import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { parseExperienceYaml } from "../../../../experience-engine/adapter/yamlExperienceAdapter.js";
import { groupTheoryLessons } from "../components/environmentTheoryIndex.js";

test("the 35 ENV-001 lessons have exactly one named module in ES and EN", async () => {
  const url = new URL("../../../../content/environments/ENV-001-automated-factory/theory.yaml", import.meta.url);
  const { sections } = parseExperienceYaml(await readFile(url, "utf8"));
  for (const [locale, title] of [["es", "Sensores e IO-Link"], ["en", "Sensors and IO-Link"]]) {
    const groups = groupTheoryLessons(sections, locale);
    assert.deepEqual(groups.map(group => group.lessons.length), [4, 3, 5, 4, 4, 5, 3, 4, 3]);
    const lessons = groups.flatMap(group => group.lessons).sort((a, b) => a.index - b.index);
    assert.deepEqual(lessons.map(lesson => lesson.id), sections.map(section => section.id));
    const sensorLesson = groups.find(group => group.title === title).lessons.find(lesson => lesson.id === "TH-06-PHOTOELECTRIC-SENSORS");
    assert.equal(sensorLesson.index, 16);
  }
});
