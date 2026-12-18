import { formatRoute } from "../../../navigation/labRoutes.js";

const modules = [
  ["Electricidad", "Electricity", [
    "TH-01-ELECTRICAL-FOUNDATIONS", "TH-29-ELEC-SUPPLY-VOLTAGES", "TH-30-ELEC-OHM-AND-MEASUREMENT"
  ]],
  ["Lectura de planos", "Reading electrical drawings", [
    "TH-31-DRAWING-TYPES", "TH-32-DRAWING-SHEET", "TH-33-DRAWING-CROSS-REFERENCES"
  ]],
  ["Neumática", "Pneumatics", [
    "TH-16-PNEUMATIC-ENERGY", "TH-17-VALVES-ACTUATORS", "TH-18-PNEUMATIC-FLOW-CONTROL"
  ]],
  ["Diagnóstico de PLC con TIA Portal", "PLC diagnostics with TIA Portal", [
    "TH-34-PLC-HARDWARE-DIAGNOSTICS", "TH-35-PLC-WATCH-TABLE", "TH-25-SEQUENCE-STATE-CONTROL"
  ]]
];

export function groupTheoryLessons(sections, locale) {
  const spanish = locale === "es";
  const lessons = sections.map((section, index) => ({ index, id: section.id, title: section.title }));
  const mappedIds = new Set(modules.flatMap(([, , ids]) => ids));
  return [
    ...modules.map(([es, en, ids]) => ({
      title: spanish ? es : en,
      lessons: lessons.filter(lesson => ids.includes(lesson.id))
    })),
    {
      title: spanish ? "Lecturas complementarias" : "Further reading",
      lessons: lessons.filter(lesson => !mappedIds.has(lesson.id))
    }
  ].filter(group => group.lessons.length);
}

export function createTheoryIndex({ documentRef, environmentId, theory, locale, sectionIndex, select }) {
  const spanish = locale === "es";
  const groups = groupTheoryLessons(theory.sections, locale);
  if (groups.length < 2) return null;
  const title = spanish ? "Índice por módulos" : "Module index";
  const panel = documentRef.createElement("details");
  panel.className = "environment-theory-index";
  const label = documentRef.createElement("summary");
  label.textContent = title;
  panel.appendChild(label);

  const nav = documentRef.createElement("nav");
  nav.setAttribute("aria-label", title);
  for (const group of groups) {
    const details = documentRef.createElement("details");
    const summary = documentRef.createElement("summary");
    summary.textContent = group.title;
    const count = documentRef.createElement("span");
    count.className = "environment-theory-index__count";
    const n = group.lessons.length;
    count.textContent = spanish ? `${n} ${n === 1 ? "lección" : "lecciones"}` : `${n} ${n === 1 ? "lesson" : "lessons"}`;
    summary.appendChild(count);
    details.appendChild(summary);
    if (group.lessons.some(lesson => lesson.index === sectionIndex)) details.open = true;

    const list = documentRef.createElement("ul");
    for (const lesson of group.lessons) {
      const row = documentRef.createElement("li");
      const link = documentRef.createElement("a");
      link.href = formatRoute({ view: "experience-lab", environmentId, theorySectionIndex: lesson.index });
      link.textContent = `${lesson.index + 1}. ${lesson.title}`;
      if (lesson.index === sectionIndex) link.setAttribute("aria-current", "page");
      link.addEventListener("click", event => {
        if (event?.ctrlKey || event?.metaKey || event?.altKey || event?.shiftKey) return;
        event?.preventDefault?.();
        panel.open = false;
        return select(lesson.index);
      });
      row.appendChild(link);
      list.appendChild(row);
    }
    details.appendChild(list);
    nav.appendChild(details);
  }
  panel.appendChild(nav);
  return panel;
}
