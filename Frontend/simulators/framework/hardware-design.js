import { bilingual as b, projectEntry } from "./engineering.js";

export const designRevision = "HW-R01";
export const statuses = {
  conceptual: b("Conceptual", "Conceptual"),
  proposed: b("Propuesto", "Proposed"),
  specified: b("Especificado", "Specified"),
  validated: b("Validado", "Validated"),
};
const provenance = {
  simulated: b("Simulada", "Simulated"),
  recorded: b("Registrada", "Recorded"),
  unknown: b("Sin valor en la traza", "Absent from trace"),
  design: b("Diseño · sin valor runtime", "Design only · no runtime value"),
};

const bi = value => typeof value?.es === "string" && !!value.es.trim() &&
  typeof value?.en === "string" && !!value.en.trim();

export function part(id, category, title, role, selection, options = {}) {
  return {
    id: "hw:" + id, category, title, role, selection, quantity: 1, manufacturer: null,
    family: null, model: null, order: null, power: null, interfaces: null,
    characteristics: null, source: null, scene: null, ...options,
  };
}

export const official = (title, url, edition) => ({ title, url, edition, checked: "2026-11-30" });

export function fieldIO(id, tag, title, bank, channel, hw, origin, options = {}) {
  return { id: "io:" + id, tag, title, bank, channel, hw: "hw:" + hw, origin, type: "BOOL",
    signal: null, block: null, unit: null, scene: null, status: "proposed", ...options };
}

export function ioAddress(bank, channel) {
  const prefix = bank.direction === "DI" ? "I" : "Q";
  return `%${prefix}${bank.byte + Math.floor(channel / 8)}.${channel % 8}`;
}

export function capacity(design, bank) {
  const used = design.io.filter(row => row.bank === bank.id).length;
  return { used, spare: bank.capacity - used, total: bank.capacity };
}

export function validateHardwareDesign(design, { signals = [], scene = [], blocks = [] } = {}) {
  if (!design || !["parts", "banks", "io", "modules", "notes", "drawings"].every(key => Array.isArray(design[key])) ||
      !Array.isArray(design.network?.nodes) || !Array.isArray(design.network?.links)) {
    return ["Incomplete hardware design"];
  }
  const errors = [];
  const check = (ok, message) => { if (!ok) errors.push(message); };
  const unique = (items, key, label) => {
    const values = items.map(key);
    check(new Set(values).size === values.length, `Duplicate ${label}`);
  };
  check(bi(design.rack) && bi(design.network.logical), "Missing bilingual rack or network scope");
  check(design.notes.every(note => bi(note.title) && bi(note.description)), "Missing bilingual design notes");
  check(design.drawings.every(item => /^hw-r01-[a-z]+\.svg$/.test(item.file) && bi(item.title)), "Invalid design drawing");
  check(design.revision === designRevision && bi(design.limitations), "Invalid design revision or scope");
  unique(design.parts, item => item.id, "hardware ID");
  unique(design.banks, item => item.id, "bank ID");
  unique(design.io, item => item.id, "I/O ID");
  unique(design.io, item => item.tag, "I/O tag");
  unique(design.modules, item => item.slot, "slot");
  unique(design.modules, item => item.hw, "rack hardware");
  unique(design.network.nodes, item => item.hw, "network node");
  unique(design.network.nodes, item => item.name, "station name");
  const parts = new Map(design.parts.map(item => [item.id, item]));
  const banks = new Map(design.banks.map(item => [item.id, item]));
  for (const item of design.parts) {
    check(item.id.startsWith("hw:") && bi(item.title) && bi(item.role) && bi(item.reason) &&
      bi(item.limits) && !!statuses[item.selection] && Number.isInteger(item.quantity) && item.quantity > 0,
    `Incomplete BOM item ${item.id}`);
    check(!item.scene || scene.includes(item.scene), `Unknown 3D reference ${item.scene}`);
    if (item.source) {
      check(item.source.url.startsWith("https://") && !!item.source.edition && !!item.source.title &&
        /^\d{4}-\d{2}-\d{2}$/.test(item.source.checked), `Incomplete source ${item.id}`);
    }
    check(!(item.order || item.selection === "specified") ||
      !!(item.source && item.manufacturer && item.model), `Unreferenced model ${item.id}`);
    check(item.selection !== "validated" || !!item.validationEvidence, `Missing validation evidence ${item.id}`);
  }
  for (const module of design.modules) {
    check(parts.has(module.hw) && Number.isInteger(module.slot) && module.slot >= 0, `Invalid slot ${module.slot}`);
  }
  const addressRanges = new Set();
  for (const bank of design.banks) {
    check(design.modules.some(module => module.hw === bank.hw) && ["DI", "DQ"].includes(bank.direction) &&
      Number.isInteger(bank.capacity) && bank.capacity > 0 && Number.isInteger(bank.byte) && bank.byte >= 0 &&
      bank.level === "24 V DC", `Invalid bank ${bank.id}`);
    for (let channel = 0; channel < bank.capacity; channel++) {
      const address = ioAddress(bank, channel);
      check(!addressRanges.has(address), `Overlapping bank address ${address}`);
      addressRanges.add(address);
    }
  }
  const assigned = [];
  for (const row of design.io) {
    const bank = banks.get(row.bank);
    check(parts.has(row.hw) && bi(row.title) && row.type === "BOOL" && !!provenance[row.origin] &&
      row.status === "proposed", `Invalid I/O row ${row.id}`);
    check(row.signal ? signals.includes(row.signal) && row.origin !== "design" : row.origin === "design",
      `Invalid runtime provenance ${row.id}`);
    check(!row.scene || scene.includes(row.scene), `Unknown I/O geometry ${row.id}`);
    check(!row.block || blocks.includes(row.block), `Unknown PLC block ${row.id}`);
    check(bank && Number.isInteger(row.channel) && row.channel >= 0 && row.channel < bank.capacity,
      `Channel outside bank ${row.id}`);
    if (bank) {
      check(row.tag.startsWith(bank.direction === "DI" ? "DI_" : "DQ_") ||
        (bank.direction === "DQ" && row.tag.startsWith("DO_")), `I/O direction mismatch ${row.id}`);
      assigned.push(ioAddress(bank, row.channel));
    }
  }
  check(assigned.length === new Set(assigned).size, "Duplicate I/O address");
  const { subnet, nodes, links } = design.network;
  const prefix = subnet.match(/^(192\.168\.\d{1,3})\.0\/24$/)?.[1];
  check(!!prefix && Number(prefix.split(".").at(-1)) <= 255, "Expected a private /24 network");
  for (const exchange of design.network.exchanges ?? []) {
    check(exchange.from !== exchange.to && [exchange.from, exchange.to].every(id => nodes.some(node => node.hw === id)) &&
      bi(exchange.role) && exchange.signals.length > 0 && exchange.signals.every(id => signals.includes(id)),
    "Invalid logical network exchange");
  }
  const assignedIps = nodes.filter(node => node.ip).map(node => node.ip);
  check(assignedIps.length === new Set(assignedIps).size, "Duplicate design IP");
  const stationIds = new Set(nodes.map(node => node.hw));
  const portUse = new Set();
  for (const node of nodes) {
    const host = Number(node.ip?.split(".").at(-1));
    check(parts.has(node.hw) && /^[a-z][a-z0-9-]*$/.test(node.name) && bi(node.interface) &&
      Number.isInteger(node.ports) && node.ports > 0, `Invalid network node ${node.hw}`);
    check(!node.ip || (node.ip === `${prefix}.${host}` && host > 0 && host < 255), `IP outside subnet ${node.ip}`);
  }
  for (const link of links) {
    check(stationIds.has(link.a) && stationIds.has(link.z) && link.a !== link.z && bi(link.role), "Invalid network link");
    for (const [id, port] of [[link.a, link.aPort], [link.z, link.zPort]]) {
      const key = id + ":" + port;
      check(Number.isInteger(port) && port > 0 && port <= nodes.find(node => node.hw === id)?.ports &&
        !portUse.has(key), `Invalid or repeated network port ${key}`);
      portUse.add(key);
    }
  }
  if (nodes.length) {
    const reachable = new Set([nodes[0].hw]);
    for (let hop = 0; hop < nodes.length - 1; hop++) {
      for (const { a, z } of links) {
        if (reachable.has(a)) reachable.add(z);
        if (reachable.has(z)) reachable.add(a);
      }
    }
    check(nodes.every(node => reachable.has(node.hw)), "Disconnected design topology");
  }
  check(design.network.status === "proposed", "Physical link status is not a design fact");
  return errors;
}

export function withHardwareDesign(project, design) {
  const original = new Map(project.nodes.map(node => [node.id, node]));
  const devices = design.modules.map(module => projectEntry("slot:" + module.slot, "device", "hardware",
    "Posición " + module.slot, "Position " + module.slot));
  const netNodes = design.network.nodes.map(node =>
    projectEntry("net:" + node.name, "device", "hardware", node.name, node.name));
  const bankNodes = design.banks.map(bank => projectEntry(bank.id, "device", "hardware", bank.id, bank.id));
  const items = design.parts.map(item => ({
    ...original.get(item.id), id: item.id, kind: "hardware", space: "hardware",
    category: item.category, title: item.title, description: item.role, hardware: item,
  }));
  const io = design.io.map(row => projectEntry(row.id, "channel", "hardware", row.tag, row.tag));
  const dossier = projectEntry("doc:hardware-design", "document", "project", "HW-R01 · Diseño de referencia", "HW-R01 · Reference design");
  const requirement = projectEntry("req:hw-r01", "requirement", "project",
    "HW-R01 · Asignación y capacidad", "HW-R01 · Allocation and capacity",
    b("Requisito didáctico de diseño: canales y puertos únicos, con capacidad de reserva visible.",
      "Educational design requirement: unique channel and port allocations with visible spare capacity."));
  const test = projectEntry("test:hw-r01", "test", "project",
    "QA-HW-R01 · Validación documental", "QA-HW-R01 · Design validation",
    b("El validador comprueba direcciones, capacidad y topología. La verificación física queda pendiente.",
      "The validator checks addresses, capacity and topology. Physical verification is pending."));
  const drawings = design.drawings.map(drawing => ({
    id: drawing.id, kind: "drawing", space: "project", title: drawing.title,
    links: [{ title: b("Abrir lámina SVG", "Open SVG drawing"), href: drawing.file }],
  }));
  const edges = [
    [dossier.id, "describes", requirement.id],
    [test.id, "verifies", requirement.id],
    ...design.drawings.flatMap(drawing => [
      [dossier.id, "describes", drawing.id],
      ...drawing.hardware.map(id => [drawing.id, "depicts", id]),
    ]),
    ...design.parts.map(item => [dossier.id, "describes", item.id]),
    ...project.edges,
    ...design.network.nodes.map(node => ["net:" + node.name, "hosts", node.hw]),
    ...design.modules.map(module => ["slot:" + module.slot, "hosts", module.hw]),
    ...design.banks.map(bank => [bank.id, "hosts", bank.hw]),
    ...design.io.flatMap(row => [
      [row.bank, "allocates", row.id], [row.hw, "terminates", row.id],
      ...(row.signal ? [[row.id, "maps", row.signal]] : []),
      ...(row.scene ? [[row.id, "locates", row.scene]] : []),
      ...(row.block ? [[row.id, "referencedBy", row.block]] : []),
    ]),
  ];
  for (const item of design.parts) {
    if (item.scene && !edges.some(([from, relation, to]) =>
      from === item.id && relation === "represents" && to === item.scene)) {
      edges.push([item.id, "represents", item.scene]);
    }
  }
  return { nodes: [...project.nodes.filter(node => !design.parts.some(item => item.id === node.id)), ...items, ...devices, ...netNodes, ...bankNodes, ...io, dossier, requirement, test, ...drawings], edges };
}

export function csv(rows) {
  const encode = input => {
    let value = String(input ?? "");
    if (/^[\s]*[=+\-@]|^[\t\r\n]/.test(value)) value = "'" + value;
    return '"' + value.replaceAll('"', '""') + '"';
  };
  return "\ufeff" + rows.map(row => row.map(encode).join(",")).join("\r\n") + "\r\n";
}

export function originLabel(origin, lang) { return provenance[origin][lang]; }
