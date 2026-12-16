import { ioAddress } from "./hardware-design.js";
import { bilingual as b } from "./engineering.js";
import { findScenario, scenarios } from "./diagnostic-scenarios.js";

const captions = {
  watch: b("PLC Watch", "PLC Watch"), variable: b("Variable", "Variable"), type: b("Tipo", "Type"),
  value: b("Valor", "Value"), address: b("Dirección propuesta", "Proposed address"),
  quality: b("Calidad", "Quality"), origin: b("Procedencia", "Provenance"),
  unavailable: b("No disponible", "Unavailable"), unknown: b("Desconocido", "Unknown"),
  unknownOrigin: b("Desconocida", "Unknown"), observed: b("Observable", "Observable"), simulated: b("Simulada", "Simulated"),
  derived: b("Derivada", "Derived"), recorded: b("Registrada", "Recorded"), design: b("Diseño", "Design"),
  all: b("Todos", "All"), filter: b("Filtrar variables", "Filter variables"),
  selected: b("Variables seleccionadas", "Selected variables"),
};

const text = (value, lang) => typeof value === "string" ? value : value?.[lang] ?? value?.es;
function el(tag, value) {
  const item = document.createElement(tag);
  if (value !== undefined) item.textContent = value;
  return item;
}

function control(tag, caption) {
  const element = el(tag);
  element.setAttribute("aria-label", caption);
  return element;
}

function grid(key, titles) {
  const table = el("table");
  table.createCaption().textContent = key;
  const header = table.createTHead().insertRow();
  for (const title of titles) {
    const cell = el("th", title);
    cell.scope = "col";
    header.append(cell);
  }
  table.createTBody();
  return table;
}

export function mountDiagnostics(host, { adapter, language, appendReferences, diagnostic = {}, selection = {}, executionControl }) {
  const t = key => captions[key]?.[language] ?? key;
  const bText = (es, en) => language === "en" ? en : es;
  const state = adapter.read();
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 2 });
  const value = signal => signal?.origin === "unknown" ? t("unknown")
    : !signal || signal.quality === "unknown" || signal.value == null ? t("unavailable")
    : typeof signal.value === "number" ? number.format(signal.value)
      : typeof signal.value === "boolean" ? (signal.value ? "TRUE" : "FALSE") : String(signal.value);
  const stage = el("section");
  stage.className = "d2r-instruments";
  host.append(stage);
  if (executionControl) stage.append(executionControl);
  const search = control("input", t("filter"));
  search.type = "search";
  search.placeholder = t("filter");
  search.value = selection.search ?? "";
  const group = control("select", bText("Tipo de dato", "Data type"));
  group.add(new Option(t("all"), "all"));
  for (const type of [...new Set(state.signals.map(signal => signal.type))].sort()) group.add(new Option(type, type));
  group.value = selection.group ?? "all";
  const selectVariables = el("details");
  selectVariables.append(el("summary", t("selected")));
  const watchKeys = ["variable", "value", "type", "address", "quality"];
  const watch = grid(t("watch"), watchKeys.map(t));
  watch.className = "d2r-watch-grid";
  const readings = new Map(), selected = selection.signals ??= new Set(state.signals.map(signal => signal.id));
  const inspector = el("aside");
  inspector.className = "d2r-inspector";
  inspector.hidden = true;
  const displayedQuality = el("p");
  const displayedOrigin = el("p");
  const displayedValue = el("p");
  function inspect(signal) {
    selection.inspected = signal.id;
    inspector.hidden = false;
    layout.classList.add("has-inspector");
    for (const [id, entry] of readings) entry.row.setAttribute("aria-current", String(id === signal.id));
    inspector.replaceChildren(el("h3", signal.id), el("p", text(diagnostic.descriptions?.[signal.id], language) ?? (language === "es" ? text(signal.name, language) : undefined)), displayedValue, displayedQuality,
      el("p", t("address") + " · " + (diagnostic.addresses?.get(signal.id) ?? "—")),
      displayedOrigin);
    appendReferences(inspector, signal.id);
    const dismiss = el("button", bText("Cerrar detalle", "Close details"));
    dismiss.type = "button";
    dismiss.onclick = () => {
      selection.inspected = undefined;
      inspector.hidden = true;
      layout.classList.remove("has-inspector");
      const entry = readings.get(signal.id);
      entry.row.removeAttribute("aria-current");
      entry.row.querySelector("button").focus();
    };
    inspector.append(dismiss);
  }
  for (const signal of state.signals) {
    const row = watch.tBodies[0].insertRow();
    const name = el("th");
    const trigger = el("button", signal.id);
    trigger.type = "button";
    trigger.onclick = () => { inspect(signal); refresh(); };
    name.append(trigger);
    name.scope = "row";
    row.append(name);
    row.dataset.engineeringEntity = signal.id;
    const assignment = diagnostic.addresses?.get(signal.id);
    const cell = row.insertCell();
    row.insertCell().textContent = signal.type;
    row.insertCell().textContent = assignment ?? "—";
    const quality = row.insertCell();
    readings.set(signal.id, { row, cell, quality, type: signal.type });
    const checkbox = el("input");
    checkbox.type = "checkbox";
    checkbox.checked = selected.has(signal.id);
    const label = el("label", signal.id);
    label.prepend(checkbox);
    selectVariables.append(label);
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) selected.add(signal.id);
      else selected.delete(signal.id);
      filter();
    });
  }
  function filter() {
    selection.search = search.value;
    selection.group = group.value;
    const query = search.value.toLowerCase();
    for (const [id, readout] of readings) {
      readout.row.hidden = !selected.has(id) || !id.toLowerCase().includes(query) ||
        (group.value !== "all" && readout.type !== group.value);
    }
  }
  filter();
  search.addEventListener("input", filter);
  group.addEventListener("change", filter);
  const watchGrid = el("div");
  watchGrid.className = "d2r-scroll";
  watchGrid.tabIndex = 0;
  watchGrid.setAttribute("role", "region");
  watchGrid.setAttribute("aria-label", t("watch"));
  watchGrid.append(watch);
  const layout = el("div");
  layout.className = "d2r-watch-layout";
  layout.append(watchGrid, inspector);
  stage.append(search, group, selectVariables, layout);
  const initial = state.signals.find(signal => signal.id === selection.inspected);
  if (initial) inspect(initial);
  function refresh() {
    const snapshot = adapter.read();
    for (const signal of snapshot.signals) {
      const readout = readings.get(signal.id);
      readout.cell.textContent = value(signal);
      readout.quality.textContent = signal.quality === "unknown" ? t("unknown") : t("observed");
      if (selection.inspected === signal.id) {
        displayedValue.textContent = t("value") + " · " + value(signal) + (signal.unit && signal.value != null ? " " + (language === "en" && signal.unit === "cajas" ? "boxes" : signal.unit) : "");
        displayedQuality.textContent = t("quality") + " · " + readout.quality.textContent;
        displayedOrigin.textContent = t("origin") + " · " + t(signal.origin === "unknown" ? "unknownOrigin" : signal.origin);
      }
    }
  }
  refresh();
  return refresh;
}

export function diagnosticDescriptions(hardware) {
  return Object.fromEntries(hardware.io.filter(row => row.signal).map(row => [row.signal, row.title]));
}

export function diagnosticAssignments(hardware) {
  return new Map(hardware.io.filter(row => row.signal).map(row => [
    row.signal, ioAddress(hardware.banks.find(bank => bank.id === row.bank), row.channel),
  ]));
}

export function scenarioContext(machine) {
  return {
    title: b("Contexto de la práctica", "Practice context"),
    render(host, lang, tools) {
      const en = lang === "en";
      const selected = findScenario(new URLSearchParams(location.search).get("scenario"));
      const catalogUrl = "../../generated/experience-engine/catalog.json";
      fetch(catalogUrl).then(response => response.ok ? response.json() : null).then(catalog => {
        const eligible = scenarios.filter(scenario => scenario.machine === machine &&
          catalog?.experiences?.some(item => item.id === scenario.experience && item.access === "free"));
        if (eligible.includes(selected)) {
          const scope = el("article");
          scope.dataset.scenarioSnapshot = selected.id;
          scope.append(el("h4", text(selected.title, lang)),
            el("p", en ? "Independent training snapshot · scenario origin" : "Instantánea didáctica independiente · origen escenario"),
            el("p", text(selected.symptom, lang)),
            el("p", `${selected.snapshot.state} · ${selected.snapshot.signal} = ${String(selected.snapshot.value)}`),
            el("p", en ? "Read-only. Return to the original Experience tab to keep your progress."
              : "Solo lectura. Vuelve a la pestaña original de la Experience para conservar el progreso."));
          tools.appendReferences(scope, "scenario:" + selected.id);
          host.append(scope);
        }
        if (!eligible.includes(selected)) host.hidden = true;
      }).catch(() => host.append(el("p", en ? "Catalog unavailable." : "Catálogo no disponible.")));
    },
  };
}

export function withDiagnosticCases(project, machine, inventory = scenarios) {
  const selected = inventory.filter(item => item.machine === machine);
  return {
    nodes: [...project.nodes,
      { id: "doc:diag-r01", kind: "document", space: "diagnostics", title: b("DIAG-R01 · Casos", "DIAG-R01 · Cases") },
      ...selected.flatMap(item => [
        { id: "scenario:" + item.id, kind: "scenario", space: "diagnostics", title: item.title },
        { id: "experience:" + item.experience, kind: "experience", space: "diagnostics", title: item.title },
        { id: "test:" + item.id, kind: "test", space: "diagnostics", title: b("QA " + item.id, "QA " + item.id) },
      ]),
    ],
    edges: [...project.edges, ...selected.flatMap(item => [
      ["doc:diag-r01", "hasScenario", "scenario:" + item.id, "DIAG-R01"],
      ["scenario:" + item.id, "delivers", "experience:" + item.experience, "DIAG-R01"],
      ["test:" + item.id, "exercises", "scenario:" + item.id, "scripts/tests/d2r3d-diagnostics.test.mjs"],
      ...item.refs.map(ref => ["scenario:" + item.id, "consults", ref, "DIAG-R01"]),
    ])],
  };
}
