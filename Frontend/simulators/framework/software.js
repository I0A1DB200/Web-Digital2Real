import { technicalTabs } from "./workspace-ui.js";
import { bilingual as b, projectEntry } from "./engineering.js";
import { csv, ioAddress } from "./hardware-design.js";
import { download, mountCodeViewer, sourceArchive } from "./code-viewer.js";
import { dependencyOrder, inspectSources } from "./plc-source.js";

const revision = "SW-R01";
const kinds = {
  ORGANIZATION_BLOCK: "OB", FUNCTION_BLOCK: "FB", FUNCTION: "FC", DATA_BLOCK: "DB", TYPE: "UDT",
};
const blockId = name => "sw:" + name;
const tagId = tag => "swtag:" + tag;
const fields = {
  id: b("ID", "ID"), type: b("Tipo", "Type"), address: b("Dirección propuesta", "Proposed address"),
  channel: b("Canal", "Channel"), hardware: b("Hardware", "Hardware"), field: b("Interfaz PLC", "PLC interface"),
  source: b("Procedencia", "Provenance"), boundary: b("Frontera DB", "DB boundary"), dependencies: b("Dependencias", "Dependencies"),
  name: b("Nombre", "Name"), section: b("Sección", "Section"), block: b("Bloque", "Block"),
};
const origins = {
  historical: b("Fuente original", "Original source"),
  reference: b("Fuente SW-R01 de referencia", "SW-R01 reference source"),
  proposed: b("Asignación de HW-R01", "HW-R01 allocation"),
  design: b("Diseño sin valor runtime", "Design without runtime values"),
  simulated: b("Runtime simulado", "Simulated runtime"),
  recorded: b("Registrado en la traza", "Recorded in trace"),
  derived: b("Derivado por el visor", "Derived by viewer"),
  unknown: b("Sin valor observable", "No observable value"),
};

export function makeSoftwareProject({ design, sources, historical, spec, signals }) {
  const blocks = inspectSources(sources).map(block => ({
    ...block, id: blockId(block.name), type: kinds[block.kind],
    origin: Object.hasOwn(historical, block.path) ? "historical" : "reference",
    description: spec.descriptions[block.name] ?? b(
      `Declaración y contrato en ${block.path}.`, `Declaration and interface in ${block.path}.`),
  }));
  const tags = design.io.map(row => {
    const bank = design.banks.find(item => item.id === row.bank);
    const mapped = spec.bindings[row.tag];
    return { id: tagId(row.tag), tag: row.tag, type: row.type, address: ioAddress(bank, row.channel),
      io: row.id, hw: row.hw, scene: row.scene, block: spec.controller,
      binding: mapped, signal: row.signal, origin: "proposed", signalOrigin: row.origin };
  });
  const physical = new Set(tags.map(tag => tag.signal));
  const blockFields = blocks.find(block => block.name === spec.boundary)?.variables ?? [];
  for (const variable of blockFields) {
    const binding = variable.id;
    if (!tags.some(tag => tag.binding === binding)) tags.push({
      id: tagId(spec.boundary + "." + binding), tag: spec.boundary + "." + binding,
      type: variable.type, address: null, binding, block: spec.boundary, origin: "reference",
    });
  }
  for (const signal of signals.filter(signal => !physical.has(signal.id))) {
    tags.push({ id: tagId(signal.id), tag: signal.id, type: signal.type, address: null,
      binding: spec.runtimeBindings?.[signal.id], signal: signal.id, origin: signal.origin });
  }
  return { revision, design, sources, historical, blocks, tags, spec, signals };
}

export function validateSoftwareProject(project) {
  const errors = [];
  const blocks = new Map(project.blocks.map(block => [block.name, block]));
  const tags = new Set(project.tags.map(tag => tag.id));
  if (blocks.size !== project.blocks.length) errors.push("Duplicate PLC declaration");
  if (tags.size !== project.tags.length) errors.push("Duplicate PLC tag");
  for (const block of project.blocks) {
    const expected = block.kind === "TYPE" ? "END_TYPE" : "END_" + block.kind;
    if (!block.source.trimEnd().replace(/;$/, "").endsWith(expected) ||
        block.path.split("/").at(-1).split(".")[0] !== block.name) errors.push(`Malformed declaration ${block.path}`);
    for (const name of block.dependencies) if (!blocks.has(name)) errors.push(`Unknown PLC dependency ${block.name} → ${name}`);
    const locals = new Set(block.variables.map(variable => variable.id));
    const code = block.source.replace(/\/\/[^\r\n]*/g, "");
    for (const [, name] of code.matchAll(/#([A-Za-z_]\w*)\s*\(/g)) {
      if (!locals.has(name)) errors.push(`Undeclared local call ${block.name} → ${name}`);
    }
    if (new Set(block.variables.map(variable => variable.id)).size !== block.variables.length) {
      errors.push(`Duplicate PLC variable in ${block.name}`);
    }
  }
  try { dependencyOrder(project.blocks); } catch (error) { errors.push(error.message); }
  const ob = blocks.get("OB1");
  const instance = project.blocks.find(block => block.instanceType === project.spec.controller);
  if (!ob || !instance || !ob.dependencies.includes(instance.name) || !ob.dependencies.includes(project.spec.boundary)) {
    errors.push("Cyclic hierarchy or DB boundary is missing");
  }
  if (ob && instance) {
    const controller = blocks.get(instance.instanceType);
    const invocation = ob.source.match(new RegExp('"' + instance.name + '"\\s*\\(([\\s\\S]*?)\\);'))?.[1] ?? "";
    const mapped = [...invocation.matchAll(/(?:^|,)\s*(\w+)\s*(:=|=>)/g)].map(match => match[1] + match[2]);
    const expected = (controller?.variables ?? []).filter(member => ["VAR_INPUT", "VAR_OUTPUT"].includes(member.section))
      .map(member => member.id + (member.section === "VAR_INPUT" ? ":=" : "=>"));
    if (mapped.length !== expected.length || new Set(mapped).size !== mapped.length || expected.some(item => !mapped.includes(item))) {
      errors.push("Cyclic FB interface does not match OB1");
    }
  }
  for (const [path, source] of Object.entries(project.historical)) {
    if (project.sources[path] !== source) errors.push(`Historical source changed: ${path}`);
  }
  const resolve = binding => {
    let block = blocks.get(project.spec.boundary);
    let type;
    for (const segment of (binding ?? "").split(".")) {
      type = block?.variables.find(variable => variable.id === segment)?.type;
      block = blocks.get(type?.replaceAll('"', ""));
    }
    return type;
  };
  for (const tag of project.tags.filter(tag => tag.io || tag.binding)) {
    const resolved = resolve(tag.binding);
    if (!resolved || (tag.type && resolved.toUpperCase() !== tag.type.toUpperCase())) errors.push(`Wrong or missing interface binding ${tag.tag}`);
  }
  if (new Set(project.tags.filter(tag => tag.address).map(tag => tag.address)).size !== project.design.io.length) {
    errors.push("PLC address coverage does not match HW-R01");
  }
  return errors;
}

export function withSoftwareProject(project, design) {
  const entries = [
    ...design.blocks.map(block => projectEntry(block.id, "software", "software", block.name, block.name)),
    ...design.tags.map(tag => projectEntry(tag.id, "plctag", "software", tag.tag, tag.tag)),
    projectEntry("doc:sw-r01", "document", "software", "SW-R01 · Proyecto PLC", "SW-R01 · PLC project"),
    projectEntry("req:sw-r01", "requirement", "project", "SW-R01 · Contrato cíclico", "SW-R01 · Cyclic contract",
      b("OB, DB de instancia y frontera coherentes con HW-R01.", "OB, instance DB and boundary consistent with HW-R01.")),
    projectEntry("test:sw-r01", "test", "project", "QA-SW-R01 · Verificación estática", "QA-SW-R01 · Static verification",
      b("Comprobación estructural reproducible, independiente de TIA.", "Reproducible structural check, independent of TIA.")),
  ];
  const dependencies = design.blocks.flatMap(block => block.dependencies.map(name => [block.id, "dependsOn", blockId(name)]));
  const pairs = new Set();
  const unique = dependencies.filter(([a, , z]) => {
    const key = [a, z].sort().join("|");
    if (pairs.has(key)) return false;
    pairs.add(key);
    return true;
  });
  return { nodes: [...project.nodes, ...entries], edges: [
    ...project.edges, ...unique,
    ["doc:sw-r01", "describes", blockId("OB1")],
    ...design.design.modules.filter(module => module.hw === "hw:cpu").map(module => ["doc:sw-r01", "describes", "slot:" + module.slot]),
    ...design.design.network.nodes.filter(node => node.hw === "hw:cpu").map(node => ["doc:sw-r01", "describes", "net:" + node.name]),
    ["doc:sw-r01", "describes", "req:sw-r01"],
    ["test:sw-r01", "verifies", "req:sw-r01"],
    ...design.tags.flatMap(tag => [
      ...(tag.io ? [[tag.id, "boundTo", tag.io]] : []),
      ...(tag.signal ? [[tag.id, "reads", tag.signal]] : []),
      ...(tag.block ? [[tag.block.startsWith("sw:") ? tag.block : blockId(tag.block), "declaresTag", tag.id]] : []),
    ]),
  ] };
}

const tagColumns = ["id", "name", "type", "address", "channel", "hardware", "block", "boundary", "field", "source"];
const tagValues = (tag, lang, boundary) => [tag.id, tag.tag, tag.type, tag.address, tag.io, tag.hw, tag.block, tag.binding ? boundary : null, tag.binding,
  origins[tag.origin][lang] + (tag.signalOrigin ? " · " + origins[tag.signalOrigin][lang] : "")];
export function plcTagCSV(project, lang) {
  return csv([tagColumns.map(key => fields[key][lang]), ...project.tags.map(tag => tagValues(tag, lang, project.spec.boundary))]);
}

export function softwareArchiveFiles(project) {
  const { spec, sources, blocks } = project;
  const interfaces = csv([["Block", "Section", "Name", "Type"], ...blocks.flatMap(block =>
    block.variables.map(variable => [block.name, variable.section, variable.id, variable.type]))]);
  const architecture = blocks.map(block => `${block.name} [${block.type}] → ${block.dependencies.join(", ") || "—"}`).join("\n");
  const readme = lang => [
    "SW-R01 · " + spec.id, "", spec.scope[lang], "", ...spec.notes.map(note =>
      note.title[lang] + "\n" + note.description[lang]),
  ].join("\n\n") + "\n";
  return { ...sources, "README.es.txt": readme("es"), "README.en.txt": readme("en"),
    "import-order.txt": dependencyOrder(blocks).join("\n") + "\n",
    "interfaces.csv": interfaces, "architecture.txt": architecture + "\n",
    "plc-tags.es.csv": plcTagCSV(project, "es"), "plc-tags.en.csv": plcTagCSV(project, "en") };
}

function node(tag, text) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  return element;
}

function control(label, action) {
  const button = node("button", label);
  button.type = "button";
  button.addEventListener("click", action);
  return button;
}

export function softwareTools(project, { initial = "OB1" } = {}) {
  const { blocks, spec } = project;
  return {
    id: "doc:sw-r01", primaryTree: true, title: b("SW-R01 · Proyecto PLC", "SW-R01 · PLC project"),
    render(host, lang, tools) {
      const en = lang === "en";
      const downloads = node("details");
      downloads.append(node("summary", en ? "Project downloads" : "Descargas del proyecto"), node("p", spec.scope[lang]),
        control(en ? "Download SW-R01 ZIP" : "Descargar ZIP SW-R01", () =>
          download(`${spec.id}-SW-R01.zip`, sourceArchive(softwareArchiveFiles(project)))));
      if (Object.keys(project.historical).length > 1) downloads.append(control(
        en ? "Download 24 original sources" : "Descargar 24 fuentes originales", () =>
          download("cobot-original-24.zip", sourceArchive(project.historical))));
      const tree = node("section");
      tree.className = "d2r-plc-tree";
      tree.append(node("h3", en ? "PLC Project" : "Proyecto PLC"));
      const contents = node("div");
      const details = node("details");
      const info = tools.inspector ?? node("aside");
      const controls = new Map();
      const verified = en ? "Static structure checked. TIA compilation and hardware testing pending."
        : "Estructura comprobada estáticamente. Compilación TIA y pruebas físicas pendientes.";
      function render(block) {
        if (tools.selection) tools.selection.block = block.name;
        for (const [id, control] of controls) control.setAttribute("aria-current", String(id === block.id));
        const language = ["DB", "UDT"].includes(block.type) ? "STEP 7" : "SCL";
        info.replaceChildren(node("h3", en ? "Block summary" : "Resumen del bloque"), node("p", block.type + " · " + language),
          node("p", block.description[lang]), node("p", origins[block.origin][lang]),
          node("p", verified));
        const source = node("section");
        source.dataset.engineeringEntity = block.id;
        source.append(node("h3", block.name));
        mountCodeViewer(source, { sources: { [block.path]: block.source }, language: lang });
        contents.replaceChildren(source);
        details.replaceChildren(node("summary", en ? "Block details" : "Detalle del bloque"));
        technicalTabs(details, [
          [en ? "Variables" : "Variables", pane => {
            const declaration = node("pre", block.variables.map(v => `${v.section} · ${v.id} : ${v.type}`).join("\n"));
            declaration.className = "d2r-plc-interface";
            pane.append(declaration);
          }],
          [en ? "Calls" : "Llamadas", pane => pane.append(node("p", block.dependencies.join(" · ") || "—"))],
          [en ? "Cross-references" : "Referencias cruzadas", pane => tools.appendReferences(pane, block.id)],
          [en ? "Verification" : "Verificación", pane => {
            pane.append(node("p", verified));
            for (const note of spec.notes) pane.append(node("h4", note.title[lang]), node("p", note.description[lang]));
            tools.appendReferences(pane, "doc:sw-r01");
          }],
        ]);
      }
      const selected = blocks.find(block => block.id === tools.target || block.name === (tools.selection?.block ?? initial)) ?? blocks[0];
      const groups = [
        ["OB", "Organization blocks", "Bloques de organización"], ["FB", "Function blocks", "Bloques de función"],
        ["FC", "Functions", "Funciones"], ["DB", "Data blocks", "Bloques de datos"], ["UDT", "PLC data types", "Tipos de datos PLC"],
      ];
      for (const [type, english, spanish] of groups) {
        const members = blocks.filter(item => item.type === type);
        if (!members.length) continue;
        const group = node("details");
        group.open = type === selected.type || type === "FB";
        group.append(node("summary", type + " · " + (en ? english : spanish)));
        for (const block of members) {
          const item = control(block.name, () => { render(block); tags.hidden = true; contents.hidden = details.hidden = false; tools.closeExplorer?.(); });
          controls.set(block.id, item);
          group.append(item);
        }
        tree.append(group);
      }
      const tags = node("details");
      tags.dataset.swPanel = "tags";
      tags.append(node("summary", "PLC Tags · " + project.tags.length), control(
        en ? "Download PLC Tags CSV" : "Descargar CSV de tags PLC", () =>
          download(`${spec.id}-PLC-tags-${lang}.csv`, plcTagCSV(project, lang), "text/csv;charset=utf-8")));
      const region = node("div");
      region.className = "d2r-hardware-scroll";
      region.tabIndex = 0;
      region.setAttribute("role", "region");
      region.setAttribute("aria-label", "PLC Tags");
      const table = node("table");
      table.createCaption().textContent = en ? "PLC Tags · proposed and logical" : "Tags PLC · propuesta y lógica";
      const header = table.createTHead().insertRow();
      for (const label of [...tagColumns.map(key => fields[key][lang]), en ? "References" : "Referencias"]) {
        const cell = node("th", label);
        cell.scope = "col";
        header.append(cell);
      }
      const rows = table.createTBody();
      for (const tag of project.tags) {
        const row = rows.insertRow();
        row.dataset.engineeringEntity = tag.id;
        const [id, ...values] = tagValues(tag, lang, project.spec.boundary);
        const heading = node("th", id);
        heading.scope = "row";
        row.append(heading);
        for (const value of values) row.insertCell().textContent = value ?? "—";
        tools.appendReferences(row.insertCell(), tag.id);
      }
      region.append(table);
      tags.append(region);
      const openTags = control("PLC Tags", () => {
        contents.hidden = details.hidden = true;
        tags.hidden = false;
        tags.open = true;
        tools.closeExplorer?.();
      });
      tree.append(openTags);
      const old = tools.tree?.querySelector(".d2r-plc-tree");
      old?.remove();
      (tools.tree ?? host).prepend(tree);
      host.append(contents, details, tags, downloads);
      if (!tools.inspector) host.append(info);
      tags.hidden = true;
      render(selected);
      if (tools.target?.startsWith("tag:")) openTags.click();
    },
  };
}
