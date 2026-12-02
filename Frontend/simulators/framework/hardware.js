import { bilingual as b } from "./engineering.js";
import { capacity, csv, ioAddress, originLabel, statuses } from "./hardware-design.js";
import { download } from "./code-viewer.js";

export const hardwareCategories = {
  control: { es: "Sistemas de control", en: "Control systems" },
  sensors: { es: "Sensores e instrumentación", en: "Sensors and instrumentation" },
  actuators: { es: "Actuadores y accionamientos", en: "Actuators and drives" },
  networks: { es: "Comunicaciones industriales", en: "Industrial communications" },
  electrical: { es: "Sistemas eléctricos", en: "Electrical systems" },
  safety: { es: "Sistemas de seguridad", en: "Safety systems" },
  robotics: { es: "Robótica", en: "Robotics" },
  hmi: { es: "HMI y SCADA", en: "HMI and SCADA" },
  mechanical: { es: "Sistemas mecánicos y neumáticos", en: "Mechanical and pneumatic systems" },
};

export function hardwareEntries(components, documentation = []) {
  const sections = Object.entries(hardwareCategories).flatMap(([key, title]) => {
    const members = components.filter(component => component.category === key);
    return members.length ? [{ title, items: members }] : [];
  });
  return [...sections, ...documentation];
}

const words = {
  id: b("ID", "ID"), part: b("Componente", "Component"), qty: b("Cantidad", "Quantity"),
  category: b("Categoría", "Category"), maker: b("Fabricante", "Manufacturer"), family: b("Familia", "Family"),
  model: b("Modelo", "Model"), order: b("Referencia comercial", "Order number"), role: b("Función", "Function"),
  selection: b("Estado", "Status"), power: b("Alimentación", "Power"), interfaces: b("Interfaces", "Interfaces"),
  traits: b("Características", "Characteristics"), reason: b("Justificación", "Rationale"), source: b("Fuente oficial", "Official source"),
  checked: b("Consulta", "Checked"), edition: b("Edición", "Edition"), limits: b("Limitaciones", "Limitations"),
  scene: b("Objeto 3D", "3D object"), slot: b("Posición", "Position"), type: b("Tipo", "Type"),
  address: b("Dirección propuesta", "Proposed address"), used: b("Usados", "Used"), spare: b("Libres", "Spare"),
  total: b("Capacidad", "Capacity"), ref: b("Referencias", "References"), tag: b("Tag", "Tag"),
  bank: b("Banco", "Bank"), channel: b("Canal", "Channel"), origin: b("Procedencia", "Provenance"),
  block: b("Bloque PLC", "PLC block"), station: b("Estación", "Station"), ip: b("IP propuesta", "Proposed IP"),
  ports: b("Puertos", "Ports"), from: b("Origen", "From"), to: b("Destino", "To"), unit: b("Unidad", "Unit"),
  signal: b("Señal runtime", "Runtime signal"), device: b("Módulo", "Module"),
  wiring: b("Interfaz eléctrica propuesta", "Proposed electrical interface"),
};
const views = {
  bom: b("Inventario · BOM", "Inventory · BOM"),
  configuration: b("Configuración de dispositivos D2R", "D2R Device Configuration"),
  network: b("Dispositivos y redes", "Devices & Networks"),
  io: b("Mapa de E/S", "I/O Map"),
};

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function headings(keys, lang) { return keys.map(key => words[key][lang]); }

function table(host, title, columns, rows, lang, refs, { entity = false } = {}) {
  const scroll = element("div");
  scroll.className = "d2r-hardware-scroll";
  scroll.tabIndex = 0;
  scroll.setAttribute("role", "region");
  scroll.setAttribute("aria-label", title);
  const table = element("table");
  table.createCaption().textContent = title;
  const head = table.createTHead().insertRow();
  for (const text of headings(columns, lang)) {
    const cell = element("th", text);
    cell.scope = "col";
    head.append(cell);
  }
  if (refs) {
    const cell = element("th", words.ref[lang]);
    cell.scope = "col";
    head.append(cell);
  }
  const body = table.createTBody();
  for (const [id, values] of rows) {
    const row = body.insertRow();
    if (id && entity) row.dataset.engineeringEntity = id;
    for (const [index, value] of values.entries()) {
      if (index === 0) {
        const header = element("th", String(value));
        header.scope = "row";
        row.append(header);
      } else row.insertCell().textContent = value ?? "—";
    }
    if (refs) refs(row.insertCell(), id);
  }
  scroll.append(table);
  host.append(scroll);
}

function sourceLink(source) {
  const link = element("a", `${source.title} · ${source.edition} · ${source.checked}`);
  link.href = source.url;
  link.target = "_blank";
  link.rel = "noopener";
  return link;
}

const partKeys = ["id", "category", "part", "maker", "family", "model", "order", "qty", "role",
  "traits", "power", "interfaces", "reason", "source", "edition", "checked", "selection", "scene", "limits"];

export function partValues(item, lang) {
  return [item.id, hardwareCategories[item.category]?.[lang], item.title[lang], item.manufacturer, item.family,
    item.model, item.order, item.quantity, item.role[lang], item.characteristics, item.power, item.interfaces,
    item.reason[lang], item.source?.url, item.source?.edition, item.source?.checked, statuses[item.selection][lang],
    item.scene ?? (lang === "es" ? "Sin objeto 3D directo" : "No direct 3D object"), item.limits[lang]];
}

export function hardwareCard(host, item, lang, design) {
  const details = element("section");
  const data = element("dl");
  const values = partValues(item, lang);
  const advanced = element("details");
  advanced.append(element("summary", lang === "en" ? "Component properties" : "Propiedades del componente"));
  const supplemental = element("dl");
  const priority = new Set(["role", "maker", "model", "order", "scene"]);
  for (const [index, key] of partKeys.entries()) {
    if (["part", "id"].includes(key)) continue;
    const target = priority.has(key) ? data : supplemental;
    target.append(element("dt", words[key][lang]));
    const dd = element("dd");
    if (key === "source" && item.source) dd.append(sourceLink(item.source));
    else if (key === "scene") dd.textContent = item.scene ? (lang === "en" ? "3D model available" : "Modelo 3D disponible") : values[index];
    else dd.textContent = values[index] ?? (lang === "es" ? "Por determinar" : "To be determined");
    target.append(dd);
  }
  if (design) {
    for (const row of design.io.filter(row => row.hw === item.id)) {
      const bank = design.banks.find(bank => bank.id === row.bank);
      data.append(element("dt", lang === "en" ? "PLC assignment" : "Asignación PLC"),
        element("dd", [row.tag, bank && ioAddress(bank, row.channel), design.parts.find(part => part.id === bank?.hw)?.title[lang], row.block].filter(Boolean).join(" · ")));
    }
  }
  advanced.append(supplemental);
  details.append(data, advanced);
  host.append(details);
}

const ioKeys = ["id", "tag", "role", "type", "address", "device", "bank", "channel",
  "part", "signal", "scene", "block", "origin", "selection", "unit", "wiring"];

export function ioValues(design, row, lang) {
  const bank = design.banks.find(item => item.id === row.bank);
  const interfaceType = bank.direction === "DI"
    ? b("24 V DC · fuente PNP o contacto acondicionado", "24 V DC · PNP source or conditioned contact")
    : b("24 V DC · salida sourcing a interfaz interpuesta", "24 V DC · sourcing output to interposing interface");
  return [row.id, row.tag, row.title[lang], row.type, ioAddress(bank, row.channel), bank.hw, row.bank, row.channel,
    row.hw, row.signal, row.scene, row.block, originLabel(row.origin, lang), statuses[row.status][lang], row.unit, interfaceType[lang]];
}

export function hardwareCSV(design, kind, lang, refs = () => []) {
  const rows = kind === "bom" ? design.parts.map(item => [...partValues(item, lang), refs(item.id).join(" | ")])
    : design.io.map(row => [...ioValues(design, row, lang), refs(row.id).join(" | ")]);
  return csv([[...headings(kind === "bom" ? partKeys : ioKeys, lang), words.ref[lang]], ...rows]);
}

function exportButton(host, design, kind, lang, refs) {
  const text = lang === "es" ? "Exportar CSV" : "Export CSV";
  const button = element("button", text);
  button.type = "button";
  button.addEventListener("click", () => download(`d2r-${kind}-${lang}.csv`,
    hardwareCSV(design, kind, lang, refs), "text/csv;charset=utf-8"));
  host.append(button);
}

export function hardwareTools(design) {
  return Object.entries(views).map(([id, title]) => ({
    title,
    render(host, lang, tools) {
      const detail = element("details");
      detail.dataset.hardwareView = id;
      detail.append(element("summary", title[lang]));
      detail.append(element("p", design.limitations[lang]));
      const name = hardwareId => design.parts.find(item => item.id === hardwareId)?.title[lang] ?? tools.name?.(hardwareId) ?? "—";
      if (id === "bom") {
        exportButton(detail, design, id, lang, tools.references);
        table(detail, title[lang], ["part", "qty", "order", "selection"], design.parts.map(item => [
          item.id, [item.title[lang], item.quantity, item.order, statuses[item.selection][lang]],
        ]), lang, tools.appendReferences);
      }
      if (id === "configuration") {
        detail.append(element("p", design.rack[lang]));
        table(detail, title[lang], ["slot", "part"], design.modules.map(item => [
          "slot:" + item.slot, [item.slot, name(item.hw)],
        ]), lang, tools.appendReferences, { entity: true });
        table(detail, lang === "es" ? "Capacidad por banco" : "Capacity by bank",
          ["bank", "type", "used", "spare", "total"], design.banks.map(bank => {
            const { used, spare, total } = capacity(design, bank);
            return [bank.id, [name(bank.hw), bank.direction + " · " + bank.level, used, spare, total]];
          }), lang, tools.appendReferences, { entity: true });
      }
      if (id === "io") {
        exportButton(detail, design, id, lang, tools.references);
        const visibleKeys = ioKeys.filter(key => key !== "id");
        table(detail, title[lang], visibleKeys, design.io.map(row => {
          const values = ioValues(design, row, lang);
          return [row.id, visibleKeys.map(key => {
            const value = values[ioKeys.indexOf(key)];
            return ["device", "bank", "part", "scene"].includes(key) && value ? name(value) : value;
          })];
        }),
          lang, tools.appendReferences, { entity: true });
      }
      if (id === "network") {
        detail.append(element("p", design.network.subnet + " · " + statuses.proposed[lang]));
        table(detail, title[lang], ["station", "part", "ip", "interfaces", "ports"], design.network.nodes.map(node => [
          "net:" + node.name, [node.name, name(node.hw), node.ip, node.interface[lang], node.ports],
        ]), lang, tools.appendReferences, { entity: true });
        table(detail, lang === "es" ? "Enlaces propuestos" : "Proposed links", ["from", "to", "role"],
          design.network.links.map(link => [null, [`${name(link.a)} / ${link.aPort}`, `${name(link.z)} / ${link.zPort}`, link.role[lang]]]), lang);
        if (design.network.exchanges?.length) {
          table(detail, lang === "es" ? "Intercambio lógico sin offsets" : "Logical exchange without offsets",
            ["from", "to", "role", "signal"], design.network.exchanges.map(exchange =>
              [null, [name(exchange.from), name(exchange.to), exchange.role[lang], exchange.signals.join(", ")]]), lang);
        }
        detail.append(element("p", design.network.logical[lang]));
        if (design.network.guide) detail.append(sourceLink(design.network.guide));
      }
      host.replaceChildren(detail);
    },
  }));
}

export function hardwareDossier(design) {
  return {
    id: "doc:hardware-design",
    title: b("HW-R01 · Diseño de referencia", "HW-R01 · Reference design"),
    description: design.limitations,
    render(host, lang) {
      for (const note of design.notes) {
        const section = element("section");
        section.append(element("h4", note.title[lang]), element("p", note.description[lang]));
        host.append(section);
      }
    },
  };
}
