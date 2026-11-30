import { bilingual as b } from "./engineering.js";
import { ioAddress } from "./hardware-design.js";

export const engRevision = "ENG-R01";
export const disciplines = {
  electrical: b("Electricidad", "Electrical"),
  safety: b("Safety conceptual", "Conceptual safety"),
  fluid: b("Neumática y vacío", "Pneumatics and vacuum"),
  mechanical: b("Mecánica", "Mechanical"),
  network: b("Red industrial", "Industrial network"),
};
const pending = b("Diseño didáctico preliminar · no liberado para fabricación o instalación",
  "Preliminary educational design · not released for fabrication or installation");
const wiringLimit = b("Referencias de borna funcionales D2R. Sin pinout, sección de cable, calibre ni numeración de fabricante.",
  "D2R functional terminal references. No manufacturer pinout, conductor size, rating or terminal numbering.");

export function terminalId(row) {
  return "terminal:" + row.tag;
}

export function makeDrawings(spec, hardware, software) {
  const selectPart = id => hardware.parts.find(part => part.id === id);
  const bind = new Map(software.tags.filter(tag => tag.io).map(tag => [tag.io, tag]));
  const flow = (discipline, suffix, title, groups, limits) => ({
    discipline, suffix, title, groups, limits,
    refs: [...new Set(groups.flatMap(group => group.refs ?? []))],
    source: "HW-R01 / ENG-R01",
    diagram: null,
    legend: b("Bloques = función; flecha = flujo funcional. No a escala.", "Blocks = function; arrow = functional flow. Not to scale."),
  });
  const io = direction => {
    const banks = hardware.banks.filter(bank => bank.direction === direction);
    const ioRows = hardware.io.filter(row => banks.some(bank => bank.id === row.bank));
    const groups = ioRows.map(row => {
      const bank = banks.find(item => item.id === row.bank);
      const tag = bind.get(row.id);
      const address = ioAddress(bank, row.channel);
      const component = selectPart(row.hw);
      const terminal = "X-" + (direction === "DI" ? "I" : "Q") + address.slice(2).replace(".", "-");
      return {
        title: b(`${terminal} · ${address} · ${row.tag}`, `${terminal} · ${address} · ${row.tag}`),
        text: b(`${component.title.es} · canal ${row.channel} · ${bank.id} · ${tag?.binding ?? "pendiente"}`,
          `${component.title.en} · channel ${row.channel} · ${bank.id} · ${tag?.binding ?? "pending"}`),
        refs: [terminalId(row), row.id, row.hw, tag?.id].filter(Boolean),
      };
    });
    if (!groups.length) groups.push({
      title: b("Sin canales asignados", "No allocated channels"),
      text: b("Esta dirección de E/S no se utiliza en esta revisión.", "This I/O direction is unused in this revision."),
      refs: [],
    });
    const result = flow("electrical", direction === "DI" ? "E02" : "E03", direction === "DI"
      ? b("Entradas y bornas funcionales", "Inputs and functional terminals")
      : b("Salidas y bornas funcionales", "Outputs and functional terminals"), groups, wiringLimit);
    return { ...result, source: "HW-R01 / SW-R01", legend: direction === "DI"
      ? b("Entrada de 24 V DC propuesta desde PNP o contacto acondicionado. X-I es el ID de estudio.", "Proposed 24 V DC input from PNP or conditioned contact. X-I is the study ID.")
      : b("Salida de 24 V DC propuesta hacia interfaz interpuesta. X-Q es el ID de estudio.", "Proposed 24 V DC output to an interposing interface. X-Q is the study ID.") };
  };
  const networkGroups = [
    { title: b(hardware.network.subnet, hardware.network.subnet), text: hardware.network.logical,
      refs: ["doc:sw-r01"] },
    ...hardware.network.nodes.map(node => ({
      title: b(`${node.name} · ${node.ip ?? "sin IP"}`, `${node.name} · ${node.ip ?? "no IP"}`),
      text: node.interface, refs: ["net:" + node.name, node.hw],
    })),
    ...hardware.network.links.map(link => ({
      title: b(`${link.a} / ${link.aPort} → ${link.z} / ${link.zPort}`, `${link.a} / ${link.aPort} → ${link.z} / ${link.zPort}`),
      text: link.role, refs: [link.a, link.z],
    })),
    ...(hardware.network.exchanges ?? []).map(link => ({
      title: link.role, text: b(link.signals.join(" · "), link.signals.join(" · ")),
      refs: [...link.signals, "doc:sw-r01"],
    })),
  ];
  const records = [
    { ...flow("electrical", "E01", b("Unifilar funcional y potencia/control", "Functional power and control single-line"),
      spec.power, b("Alimentación, protección y bornas por dimensionar. Separar cargas de potencia del ramal de control 24 V DC.",
        "Supply, protection and terminals require sizing. Separate motive loads from the 24 V DC control branch.")), diagram: { nodes: spec.power.map(item => item.title), links: spec.powerLinks } },
    io("DI"), io("DQ"),
    flow("safety", "S01", b("Zonas y funciones de protección", "Zones and protective functions"), spec.safety,
      b("Principios de protección, parada, aislamiento y rearme. Sin PL, SIL, categoría o conformidad acreditados.",
        "Protection, stop, isolation and restart principles. No achieved PL, SIL, category or conformity.")),
    { ...flow("fluid", "P01", spec.fluidTitle, spec.fluid,
      b("Esquema funcional sin presión, caudal, esfuerzo o carga validados. Verificar energías residuales.",
        "Functional drawing with no verified pressure, flow, force or load. Assess residual energy.")), diagram: { nodes: spec.fluid.map(item => item.title), links: spec.fluidLinks } },
    { ...flow("mechanical", "M01", b("Layout funcional y acceso", "Functional layout and access"), spec.layout,
      b("Sin escala. No utilizar coordenadas del visor como referencias calibradas ni inferir cotas.",
        "Not to scale. Do not use viewer coordinates as calibrated references or infer dimensions.")), diagram: { nodes: spec.layout.map(item => item.title), links: spec.layoutLinks, pallet: spec.palletGrid } },
    { ...flow("network", "N01", b("Topología de célula y fronteras", "Cell topology and boundaries"), networkGroups,
      b("Red privada propuesta, sin gateway ni datos de instalación. Verificación física, offsets y GSDML pendientes.",
        "Proposed private network with no gateway or plant data. Physical verification, offsets and GSDML are pending.")),
      diagram: hardware.network.nodes.length ? {
        nodes: hardware.network.nodes.map(node => b(node.name, node.name)),
        links: hardware.network.links.map(link => [
          hardware.network.nodes.findIndex(node => node.hw === link.a),
          hardware.network.nodes.findIndex(node => node.hw === link.z),
          `${link.aPort} / ${link.zPort}`,
        ]),
      } : null,
      source: "HW-R01 / SW-R01", legend: b("Puerto lógico / puerto lógico; líneas de intercambio sin offsets.",
        "Logical port / logical port; exchange lines omit offsets.") },
  ];
  return records.map((sheet, index) => ({
    ...sheet, id: "drawing:" + spec.prefix + "-" + sheet.suffix, page: index + 1,
    pages: records.length, project: spec.title, revision: engRevision, status: pending,
  }));
}

const xml = value => String(value).replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
})[character]);

function wrap(text, max) {
  const lines = [];
  for (const word of text.split(/\s+/)) {
    const index = lines.length - 1;
    if (index >= 0 && lines[index].length + word.length + 1 <= max) lines[index] += " " + word;
    else lines.push(word);
  }
  return lines;
}

export function drawingSVG(sheet, lang) {
  const title = sheet.title[lang];
  const text = (x, y, value, css = "body") => `<text x="${x}" y="${y}" class="${css}">${xml(value)}</text>`;
  const texts = (x, y, lines, css) => lines.map((line, i) => text(x, y + i * 17, line, css)).join("");
  let y = 154;
  let overview = "";
  if (sheet.diagram) {
    const { nodes, links, pallet } = sheet.diagram;
    const cols = Math.min(nodes.length, 3);
    const coord = index => [60 + (index % cols) * 305, y + Math.floor(index / cols) * 78];
    const connectors = links.map(([from, to, caption], index) => {
      const [x, start] = coord(from);
      const [z, end] = coord(to);
      // Route cross-row connections through the reserved side gutters.
      let path;
      let labelX = x + 250;
      let labelY = start + 10;
      if (start === end && z === x + 305) {
        path = `M${x + 227} ${start + 23}H${z}`;
      } else {
        const gutter = Math.min(976, Math.max(x, z) + 246 + 9 * index);
        labelX = gutter + 5;
        labelY = Math.min(start, end) + 65;
        path = `M${x + 227} ${start + 23}H${gutter}V${end + 58}H${z + 114}V${end + 46}`;
      }
      return `<path d="${path}" class="line" marker-end="url(#arrow)"/>` + (caption ? text(labelX, labelY, caption, "reference") : "");
    }).join("");
    const boxes = nodes.map((label, index) => {
      const [x, start] = coord(index);
      return `<rect x="${x}" y="${start}" width="227" height="46" rx="7" class="box"/>` +
        texts(x + 12, start + 19, wrap(label[lang], 26), "label");
    }).join("");
    overview = connectors + boxes;
    y += Math.ceil(nodes.length / cols) * 78;
    if (pallet) {
      overview += text(62, y + 19, lang === "es" ? "Depósitos lógicos · sin coordenadas" : "Logical slots · no coordinates", "label");
      for (let i = 0; i < 6; i++) {
        const x = 375 + 105 * (i % 3);
        const yRow = y + 24 * Math.floor(i / 3);
        overview += `<rect x="${x}" y="${yRow}" width="95" height="23" class="box"/>` +
          text(x + 11, yRow + 16, "PLACE_0" + (i + 1), "reference");
      }
      y += 65;
    }
  }
  const blocks = sheet.groups.map((group, index) => {
    const heading = wrap(group.title[lang], 95);
    const details = wrap(group.text[lang], 103);
    const refs = group.refs?.length ? wrap(group.refs.join(" · "), 115) : [];
    const rows = heading.length + details.length + refs.length;
    const height = 22 + 17 * rows;
    const body = `<rect x="45" y="${y}" width="910" height="${height}" rx="7" class="box"/>` +
      text(60, y + 22, String(index + 1).padStart(2, "0"), "numeral") +
      texts(102, y + 22, heading, "label") + texts(102, y + 22 + 17 * heading.length, details, "body") +
      texts(102, y + 22 + 17 * (heading.length + details.length), refs, "reference");
    y += height + 16;
    return body;
  }).join("");
  const footer = [sheet.legend[lang], sheet.limits[lang]].flatMap(line => wrap(line, 108));
  const height = y + 56 + 17 * footer.length;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 ${height}" width="1000" height="${height}" role="img" aria-labelledby="title info">
<title id="title">${xml(title)}</title><desc id="info">${xml(sheet.status[lang])}</desc>
<style>.canvas{fill:#f7fafc}.box{fill:#eaf0f5;stroke:#8393a1}.body,.label,.title,.reference,.numeral{font-family:system-ui,sans-serif;fill:#172638}.body{font-size:14px}.label{font-size:15px;font-weight:650}.title{font-size:23px;font-weight:700}.reference{font-size:12px;fill:#394e61}.numeral{font-size:14px;fill:#854000}.line{stroke:#a15814;fill:none;stroke-width:2}</style>
<defs><marker id="arrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0l5 2.5L0 5z" fill="#a15814"/></marker></defs>
<rect width="1000" height="${height}" class="canvas"/>
${text(45, 33, sheet.project[lang] + " · " + disciplines[sheet.discipline][lang], "label")}
${text(45, 64, title, "title")}
${text(45, 91, `${sheet.id} · ${sheet.revision} · ${sheet.page}/${sheet.pages} · ${sheet.source}`)}
${texts(45, 119, wrap(sheet.status[lang], 105), "reference")}
${overview}${blocks}${texts(45, y + 19, footer, "body")}
</svg>`;
}
