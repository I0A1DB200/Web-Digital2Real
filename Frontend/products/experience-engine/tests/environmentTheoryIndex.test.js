import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { groupTheoryLessons } from "../components/environmentTheoryIndex.js";

test("ENV-001 index groups all 35 localized lessons with the same route positions", async () => {
  const groups = {};
  for (const locale of ["es", "en"]) {
    const data = JSON.parse(await readFile(new URL(
      `../../../generated/experience-engine/environments/ENV-001/theory.${locale}.json`, import.meta.url
    ), "utf8"));
    groups[locale] = groupTheoryLessons(data.sections, locale);
    assert.deepEqual(groups[locale].map(group => group.lessons.length), [3, 3, 3, 3, 23]);
    const lessons = groups[locale].flatMap(group => group.lessons);
    assert.deepEqual(lessons.map(lesson => lesson.index), data.sections.map((_, index) => index));
    assert.deepEqual(lessons.map(lesson => lesson.title), data.sections.map(section => section.title));
  }
  assert.notDeepEqual(groups.es.map(group => group.title), groups.en.map(group => group.title));
  assert.deepEqual(groups.es.map(group => group.lessons.map(lesson => lesson.id)),
    groups.en.map(group => group.lessons.map(lesson => lesson.id)));
});
