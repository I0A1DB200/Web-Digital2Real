import { createReferences } from "./contract.js";
import { mountCodeViewer, download, sourceArchive } from "./code-viewer.js";

export const bilingual = (es, en) => ({ es, en });
const relationTypes = {
  hasScenario: ["document", "scenario"],
  delivers: ["scenario", "experience"],
  exercises: ["test", "scenario"],
  consults: ["scenario", ["hardware", "drawing", "channel", "plctag", "software", "signal", "scene", "document"]],
  documents: ["document", ["document", "requirement", "drawing", "software", "test", "signal"]],
  shows: ["drawing", ["hardware", "channel", "plctag", "terminal", "software", "signal", "scene", "device", "document"]],
  labelsChannel: ["terminal", ["channel", "plctag"]],
  specifiedBy: ["requirement", ["requirement", "hardware", "drawing", "software", "signal", "document"]],
  dependsOn: ["software", "software"],
  declaresTag: ["software", "plctag"],
  boundTo: ["plctag", "channel"],
  reads: ["plctag", "signal"],
  hosts: ["device", "hardware"],
  allocates: ["device", "channel"],
  terminates: ["hardware", "channel"],
  maps: ["channel", "signal"],
  locates: ["channel", "scene"],
  referencedBy: ["channel", "software"],
  represents: ["hardware", "scene"],
  observes: ["hardware", "signal"],
  describes: ["document", ["hardware", "requirement", "drawing", "software", "signal", "device"]],
  depicts: ["drawing", "hardware"],
  verifies: ["test", "requirement"],
  uses: ["software", "signal"],
  groundedIn: ["requirement", "signal"],
  contextual: [["hardware", "software", "signal", "document"], ["notebook", "experience"]],
};

export function engineeringGraph(project, signals, scene) {
  const entries = [
    ...project.nodes,
    ...signals.map(id => ({ id, kind: "signal" })),
    ...scene.map(id => ({ id, kind: "scene" })),
  ];
  const byId = new Map(entries.map(entry => [entry.id, entry]));
  if (byId.size !== entries.length) throw new Error("Duplicate engineering entity");
  for (const { id, kind, space, title } of project.nodes) {
    if (!id || !space || !title?.es || !title?.en || !Object.values(relationTypes).flat(2).includes(kind)) {
      throw new Error(`Invalid engineering entry: ${id}`);
    }
  }
  const edges = project.edges.map(([from, relation, to]) => {
    const rule = relationTypes[relation];
    if (!rule || ![from, to].every((id, i) => [rule[i]].flat().includes(byId.get(id)?.kind))) {
      throw new Error(`Invalid ${relation} relationship: ${from} → ${to}`);
    }
    return [from, to];
  });
  const provenance = new Map(project.edges.map(([a, meaning, z, source]) =>
    [[a, z].sort().join("|"), { meaning, source }]));
  return { byId, relation: (a, z) => provenance.get([a, z].sort().join("|")), related: createReferences(edges, [...byId.keys()]) };
}

export function projectEntry(id, kind, space, es, en, description, options = {}) {
  return { id, kind, space, title: bilingual(es, en), description, ...options };
}

export function projectContent(project) {
  const grouped = {};
  for (const entry of project.nodes) (grouped[entry.space] ??= []).push(entry);
  return grouped;
}

export function plcExplorer(sources, groups, { initial = "blocks", initialFile, adapter } = {}) {
  return {
    title: bilingual("Explorador PLC", "PLC explorer"),
    render(host, language) {
      const en = language === "en";
      const select = document.createElement("select");
      select.setAttribute("aria-label", en ? "PLC asset type" : "Tipo de activo PLC");
      const content = document.createElement("div");
      for (const [id, title] of Object.entries(groups)) select.add(new Option(title[language], id));
      select.value = initial;
      const render = () => {
        content.replaceChildren();
        const group = select.value;
        if (adapter && ["tags", "watch"].includes(group)) {
          const table = document.createElement("table");
          const caption = table.createCaption();
          caption.textContent = en ? "Logical adapter signals" : "Señales lógicas del adaptador";
          const header = table.createTHead().insertRow();
          const columns = en ? ["Tag", "Type", "Origin"] : ["Etiqueta", "Tipo", "Origen"];
          for (const column of columns) {
            const cell = document.createElement("th");
            cell.scope = "col";
            cell.textContent = column;
            header.append(cell);
          }
          const origin = {
            simulated: bilingual("Simulado", "Simulated"), recorded: bilingual("Registrado", "Recorded"),
            derived: bilingual("Derivado", "Derived"), unknown: bilingual("Desconocido", "Unknown"),
          };
          const snapshot = adapter.read();
          const rows = table.createTBody();
          for (const { id, type, origin: provenance } of snapshot.signals) {
            const row = rows.insertRow();
            for (const value of [id, type, origin[provenance][language]]) row.insertCell().textContent = value;
          }
          content.append(table);
          return;
        }
        const files = Object.fromEntries(Object.entries(sources).filter(([path]) => path.startsWith(group + "/")));
        if (Object.keys(files).length) {
          const status = document.createElement("p");
          status.textContent = en
            ? "Source available · TIA compilation and hardware testing unverified"
            : "Fuente disponible · compilación en TIA y pruebas de hardware sin verificar";
          content.append(status);
          mountCodeViewer(content, { sources: files, language, initial: Object.hasOwn(files, initialFile) ? initialFile : undefined });
          return;
        }
        const note = document.createElement("p");
        note.textContent = en ? "No verified source for this category." : "Categoría sin fuente verificada.";
        content.append(note);
      };
      select.addEventListener("change", render);
      host.append(select, content);
      if (Object.keys(sources).length) {
        const zip = document.createElement("button");
        zip.type = "button";
        zip.textContent = en ? "Download canonical source ZIP" : "Descargar ZIP de fuentes canónicas";
        zip.onclick = () => download("plc-reference-sources.zip", sourceArchive(sources), "application/zip");
        host.append(zip);
      }
      render();
    },
  };
}

export const plcGroups = {
  blocks: bilingual("FB · Bloques de función", "FB · Function blocks"),
  functions: bilingual("FC · Funciones", "FC · Functions"),
  types: bilingual("UDT · Tipos", "UDT · Types"),
  ob: bilingual("OB · Organización", "OB · Organization"),
  db: bilingual("DB · Bloques de datos", "DB · Data blocks"),
  tags: bilingual("Etiquetas PLC", "PLC tags"),
  watch: bilingual("Tablas Watch", "Watch tables"),
  device: bilingual("Programación de dispositivos", "Device programming"),
};
