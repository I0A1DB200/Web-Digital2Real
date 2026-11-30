// Product routes stay with the existing site. Simulators carry no assessment data.
export const notebookLink = {
  title: { es: "Engineering Notebook", en: "Engineering Notebook" },
  href: "../../index.html#engineering-notes",
};

export const experienceLabLink = {
  title: { es: "Abrir Engineering Experiences", en: "Open Engineering Experiences" },
  href: "../../index.html#experience-lab",
};

export function notebookReference(slug, title) {
  return { title, href: `../../index.html#engineering-notes/note/${encodeURIComponent(slug)}` };
}

export function experienceReference(environment, id, title) {
  return { title, href: `../../index.html#experience-lab/env/${environment}/preview/${id}` };
}
