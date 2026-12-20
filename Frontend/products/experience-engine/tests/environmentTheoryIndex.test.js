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

test("ENV-002 maps the same eleven ordered lessons into four bilingual modules", async () => {
  const root = new URL("../../../../content/environments/ENV-002-field-instrumentation/", import.meta.url);
  const pages = await Promise.all(["theory.yaml", "locales/theory.en.yaml"].map(async path => parseExperienceYaml(await readFile(new URL(path, root), "utf8"))));
  for (const [i, locale] of ["es", "en"].entries()) {
    const groups = groupTheoryLessons(pages[i].sections, locale, "ENV-002");
    assert.deepEqual(groups.map(group => group.lessons.length), [3, 3, 3, 2]);
    assert.deepEqual(groups.flatMap(group => group.lessons.map(lesson => lesson.id)), pages[0].sections.map(section => section.id));
    assert.equal(groups[3].title, i ? "Response and feedback" : "Respuesta y confirmación");
    assert.ok(pages[i].sections.every(section => !/EE[-‑–]\d{4}/u.test(section.body)));
  }
  assert.ok(pages[0].sections.every((section, index) => section.media_ids[0] === pages[0].media[index].id));
  assert.deepEqual(groupTheoryLessons(pages[0].sections, "es", "ENV-999"), []);
});

test("ENV-003 groups all eleven lessons in five bilingual modules", async () => {
  const root = new URL("../../../../content/environments/ENV-003-industrial-communications-networks/", import.meta.url);
  const pages = await Promise.all(["theory.yaml", "locales/theory.en.yaml"].map(async path => parseExperienceYaml(await readFile(new URL(path, root), "utf8"))));
  for (const [i, locale] of ["es", "en"].entries()) {
    const groups = groupTheoryLessons(pages[i].sections, locale, "ENV-003");
    assert.deepEqual(groups.map(group => group.lessons.length), [3, 2, 2, 3, 1]);
    assert.deepEqual(groups.flatMap(group => group.lessons.map(lesson => lesson.id)), pages[0].sections.map(section => section.id));
    assert.equal(groups[4].title, i ? "Layer-by-layer diagnosis" : "Diagnóstico por capas");
    assert.ok(pages[i].sections.every(section => !/EE[-‑–]\d{4}/u.test(section.body)));
  }
});

test("ENV-004 groups all eleven illustrated lessons once in both languages", async () => {
  const root = new URL("../../../../content/environments/ENV-004-industrial-electrical-systems/", import.meta.url);
  const pages = await Promise.all(["theory.yaml", "locales/theory.en.yaml"].map(async path => parseExperienceYaml(await readFile(new URL(path, root), "utf8"))));
  for (const [i, locale] of ["es", "en"].entries()) {
    const groups = groupTheoryLessons(pages[i].sections, locale, "ENV-004");
    assert.deepEqual(groups.map(group => group.lessons.length), [3, 2, 2, 2, 2]);
    assert.deepEqual(groups.flatMap(group => group.lessons.map(lesson => lesson.id)), pages[0].sections.map(section => section.id));
    assert.equal(groups[4].title, i ? "Electrical drawings and measurement" : "Planos y medición");
    assert.equal(pages[i].media.length, 11);
    assert.ok(pages[i].sections.every((section, index) => section.media_ids.length === 1 && section.media_ids[0] === pages[i].media[index].id && !/EE[-‑–]\d{4}/u.test(section.body)));
  }
});
