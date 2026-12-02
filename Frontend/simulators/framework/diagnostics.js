import { ioAddress } from "./hardware-design.js";
import { bilingual as b } from "./engineering.js";
import { findScenario, scenarioRoute, scenarios } from "./diagnostic-scenarios.js";

const captions = {
  watch: b("PLC Watch", "PLC Watch"), variable: b("Variable", "Variable"), type: b("Tipo", "Type"),
  value: b("Valor", "Value"), group: b("Grupo", "Group"), address: b("Dirección de diseño", "Design address"),
  quality: b("Calidad", "Quality"), origin: b("Procedencia", "Provenance"), unit: b("Unidad", "Unit"),
  reference: b("Referencias", "References"), trace: b("Traza de señales", "Signal trace"),
  sequence: b("Monitor de secuencia", "Sequence monitor"), events: b("Registro de eventos", "Event log"),
  alarm: b("Gestor de alarmas", "Alarm manager"), device: b("Diagnóstico de dispositivos", "Device diagnostics"),
  unknown: b("Sin datos", "Unavailable"), unknownOrigin: b("Desconocida", "Unknown"), observed: b("Observable", "Observable"), simulated: b("Simulada", "Simulated"),
  derived: b("Derivada", "Derived"), recorded: b("Registrada", "Recorded"), design: b("Diseño", "Design"),
  all: b("Todos", "All"), filter: b("Filtrar variables", "Filter variables"),
  selected: b("Variables seleccionadas", "Selected variables"), compare: b("Comparar con", "Compare with"),
  marker: b("Marcador de muestra", "Sample marker"), sample: b("Muestra", "Sample"),
};

const text = (value, lang) => typeof value === "string" ? value : value?.[lang] ?? value?.es;
const groupFor = id => id.startsWith("DI_") ? "DI" : /^(DO|DQ)_/.test(id) ? "DQ" : "PLC";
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

const supported = value => typeof value === "boolean" || (typeof value === "number" && Number.isFinite(value));

function plot(canvas, samples, ids, marker) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const w = canvas.width, h = canvas.height;
  context.clearRect(0, 0, w, h);
  const x = index => 20 + index * (w - 40) / Math.max(1, samples.length - 1);
  context.strokeStyle = "#607485";
  context.beginPath();
  context.moveTo(x(marker), 0);
  context.lineTo(x(marker), h);
  context.stroke();
  ids.filter(Boolean).forEach((id, series) => {
    const readings = samples.map(sample => sample.signals.find(signal => signal.id === id)?.value);
    const numeric = readings.filter(supported).map(Number);
    if (!numeric.length) return;
    const min = Math.min(0, ...numeric), max = Math.max(1, ...numeric);
    const y = value => h - 15 - (Number(value) - min) / (max - min) * (h - 30);
    context.strokeStyle = series ? "#83d1ed" : "#efaa65";
    context.fillStyle = context.strokeStyle;
    context.beginPath();
    for (let index = 0; index < readings.length; index++) {
      const reading = readings[index];
      if (!supported(reading)) continue;
      const previous = readings[index - 1];
      if (!supported(previous)) context.moveTo(x(index), y(reading));
      else {
        if (typeof reading === "boolean") context.lineTo(x(index), y(previous));
        context.lineTo(x(index), y(reading));
      }
    }
    context.stroke();
    if (supported(readings[marker])) context.fillRect(x(marker) - 3, y(readings[marker]) - 3, 6, 6);
  });
}

export function mountDiagnostics(host, { adapter, trace, language, appendReferences, diagnostic = {}, activeInstrument = "watch", selection = {}, selectInstrument, renderExperiences }) {
  const t = key => captions[key]?.[language] ?? key;
  const bText = (es, en) => language === "en" ? en : es;
  const tools = el("nav");
  tools.setAttribute("aria-label", bText("Instrumentos", "Instruments"));
  const stage = el("div");
  stage.className = "d2r-instruments";
  const instruments = new Map([
    ["watch", t("watch")], ["trace", t("trace")], ["sequence", t("sequence")],
    ["alarm", t("alarm")], ["events", t("events")], ["device", t("device")],
    ["experiences", "Experiences"],
  ].map(([key, title]) => [key, { title, pane: el("section") }]));
  function choose(key) {
    for (const [id, entry] of instruments) {
      entry.pane.hidden = id !== key;
      entry.control.setAttribute("aria-current", id === key ? "page" : "false");
    }
    selectInstrument?.(key);
  }
  for (const [key, entry] of instruments) {
    entry.control = el("button", entry.title);
    entry.control.type = "button";
    entry.control.dataset.instrument = key;
    entry.control.addEventListener("click", () => choose(key));
    tools.append(entry.control);
    stage.append(entry.pane);
  }
  const pane = key => instruments.get(key).pane;
  host.append(tools, stage);
  choose(activeInstrument);
  renderExperiences?.(pane("experiences"));
  const state = adapter.read();
  const value = signal => !signal || signal.quality === "unknown" || signal.value == null ? t("unknown")
    : typeof signal.value === "number" ? new Intl.NumberFormat(language, { maximumFractionDigits: 2 }).format(signal.value)
      : String(signal.value);
  const sequence = el("p"), currentEvent = el("p");
  const sequenceDetail = el("section");
  const events = el("ol");
  pane("sequence").append(el("h3", t("sequence")), sequence, sequenceDetail);
  pane("alarm").append(el("h3", t("alarm")), currentEvent);
  const alarm = el("details");
  alarm.append(el("summary", bText("Contrato de alarma", "Alarm contract")),
    el("p", bText("Fuente de diseño SW-R01. El reconocimiento registra que la alarma se ha visto. El rearme depende de la eliminación de la causa.",
      "SW-R01 design source. Acknowledgment records that the alarm was seen. Reset depends on clearing its cause.")));
  for (const definition of diagnostic.alarms ?? []) {
    const item = el("article");
    item.append(el("h4", definition.id), el("p", text(definition.description, language)),
      el("p", bText("Severidad: inhibición de proceso · Calidad: sin estado observable · Procedencia: diseño",
        "Severity: process inhibit · Quality: no observable state · Provenance: design")));
    const facts = el("dl");
    for (const field of [bText("Activa", "Active"), bText("Reconocida", "Acknowledged"),
      bText("Causa eliminada", "Cause cleared"), bText("Rearme", "Reset")]) {
      facts.append(el("dt", field), el("dd", t("unknown")));
    }
    item.append(facts);
    appendReferences(item, definition.ref);
    alarm.append(item);
  }
  pane("alarm").append(alarm);
  pane("events").append(el("h3", t("events")), events);

  pane("device").append(el("h3", t("device")));
  for (const item of diagnostic.devices ?? []) {
    const device = el("details");
    device.append(el("summary", text(item.title, language)),
      el("p", bText("Estado de enlace y diagnóstico físico no observables. Consultar asignación de diseño.",
        "Physical link and diagnostics are unobservable. See design allocation.")));
    appendReferences(device, item.ref);
    pane("device").append(device);
  }

  const search = control("input", t("filter"));
  search.type = "search";
  search.value = selection.search ?? "";
  const group = control("select", t("group"));
  for (const key of ["all", "DI", "DQ", "PLC"]) group.add(new Option(t(key), key));
  group.value = selection.group ?? "all";
  const selectVariables = el("details");
  selectVariables.append(el("summary", t("selected")));
  const watchKeys = ["variable", "address", "type", "value", "quality"];
  const watch = grid(t("watch"), watchKeys.map(t));
  watch.className = "d2r-watch-grid";
  const readings = new Map(), selected = selection.signals ??= new Set(state.signals.map(signal => signal.id));
  const primary = control("select", t("trace"));
  const comparison = control("select", t("compare"));
  comparison.add(new Option("—", ""));
  const inspector = el("aside");
  inspector.className = "d2r-inspector";
  inspector.hidden = true;
  const displayedQuality = el("p");
  const displayedValue = el("p");
  function inspect(signal) {
    selection.inspected = signal.id;
    inspector.hidden = false;
    layout.classList.add("has-inspector");
    for (const [id, entry] of readings) entry.row.setAttribute("aria-current", String(id === signal.id));
    inspector.replaceChildren(el("h3", signal.id), el("p", text(diagnostic.descriptions?.[signal.id], language) ?? (language === "es" ? text(signal.name, language) : undefined)), displayedValue, displayedQuality,
      el("p", t("address") + " · " + (diagnostic.addresses?.get(signal.id) ?? "—")),
      el("p", t("origin") + " · " + t(signal.origin === "unknown" ? "unknownOrigin" : signal.origin)));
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
    row.insertCell().textContent = assignment ?? "—";
    row.insertCell().textContent = signal.type;
    const cell = row.insertCell();
    const quality = row.insertCell();
    readings.set(signal.id, { row, cell, quality });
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
    primary.add(new Option(signal.id, signal.id));
    comparison.add(new Option(signal.id, signal.id));
  }
  function filter() {
    selection.search = search.value;
    selection.group = group.value;
    const query = search.value.toLowerCase();
    for (const [id, readout] of readings) {
      readout.row.hidden = !selected.has(id) || !id.toLowerCase().includes(query) ||
        (group.value !== "all" && groupFor(id) !== group.value);
    }
  }
  filter();
  if (selection.primary) primary.value = selection.primary;
  if (selection.comparison) comparison.value = selection.comparison;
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
  pane("watch").append(search, group, selectVariables, layout);
  const initial = state.signals.find(signal => signal.id === selection.inspected);
  if (initial) inspect(initial);
  const related = el("details");
  related.append(el("summary", t("trace")));
  const traceHost = el("div");
  related.append(traceHost);
  pane("watch").append(related);
  function placeTrace() {
    (pane("trace").hidden ? related : pane("trace")).append(traceHost);
  }
  tools.addEventListener("click", placeTrace);

  const marker = control("input", t("marker"));
  marker.type = "range";
  marker.min = "0";
  const timeBasis = el("p"), sample = el("p");
  const canvas = el("canvas");
  canvas.className = "d2r-trace-plot";
  canvas.width = 480;
  canvas.height = 144;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", t("trace"));
  const follow = el("button", bText("Seguir muestra actual", "Follow current sample"));
  follow.type = "button";
  follow.addEventListener("click", () => { follows = true; refresh(); });
  traceHost.append(el("h3", t("trace")), timeBasis, primary, comparison, marker, follow, sample, canvas,
    el("p", bText("Naranja: señal principal. Azul: comparación. Cada curva tiene escala propia y el marcador muestra unidades nativas.",
      "Orange: primary signal. Blue: comparison. Each curve has its own scale and the marker shows native units.")));
  let follows = true, previousState, plotKey;
  function refresh() {
    const snapshot = adapter.read();
    sequence.textContent = `${t("sequence")} · ${snapshot.sequence ?? t("unknown")}`;
    currentEvent.textContent = text(snapshot.event, language) || t("unknown");
    if (previousState !== snapshot.sequence) {
      previousState = snapshot.sequence;
      sequenceDetail.replaceChildren(el("p", text(diagnostic.sequence?.[snapshot.sequence], language) ||
        bText("Sin estado activo documentado.", "No documented active state.")));
      for (const ref of diagnostic.sequenceRefs ?? []) appendReferences(sequenceDetail, ref);
    }
    for (const signal of snapshot.signals) {
      const readout = readings.get(signal.id);
      readout.cell.textContent = value(signal);
      readout.quality.textContent = signal.quality === "unknown" ? t("unknown") : t("observed");
      if (selection.inspected === signal.id) {
        displayedValue.textContent = t("value") + " · " + value(signal) + (signal.unit && signal.value != null ? " " + (language === "en" && signal.unit === "cajas" ? "boxes" : signal.unit) : "");
        displayedQuality.textContent = t("quality") + " · " + readout.quality.textContent;
      }
    }
    const samples = diagnostic.samples?.() ?? trace.recent().slice(-240);
    const received = samples.at(-1)?.time;
    const unit = received?.unit ?? snapshot.time?.unit ?? "—";
    timeBasis.textContent = bText("Base temporal: ", "Time base: ") + unit;
    marker.max = String(Math.max(0, samples.length - 1));
    if (follows) {
      const current = diagnostic.samples ? samples.findIndex(row => row.time?.value === snapshot.time?.value) : samples.length - 1;
      marker.value = String(Math.max(0, current));
    }
    const index = Number(marker.value);
    const selectedSample = samples[index];
    selection.primary = primary.value;
    selection.comparison = comparison.value;
    const keys = [primary.value, comparison.value].filter(Boolean);
    sample.textContent = selectedSample ? [`${selectedSample.time?.value ?? "—"} ${unit}`,
      ...keys.map(id => {
        const signal = selectedSample.signals.find(item => item.id === id);
        return `${id}: ${value(signal)}${signal?.unit && signal.value != null ? " " + signal.unit : ""}`;
      })].join(" · ") : t("unknown");
    const recentEvents = samples.filter(row => row.event).filter((row, i, all) =>
      i === 0 || text(row.event, language) !== text(all[i - 1].event, language)).slice(-8);
    const key = JSON.stringify([index, keys, samples.map(row => [row.time, ...keys.map(id =>
      row.signals.find(signal => signal.id === id)?.value)]), recentEvents.map(row => row.event)]);
    if (key === plotKey) return;
    plotKey = key;
    events.replaceChildren(...recentEvents.map(row => el("li", `${row.time?.value ?? "—"} ${unit} · ${text(row.event, language)}`)));
    plot(canvas, samples, keys, index);
  }
  marker.addEventListener("input", () => { follows = false; refresh(); });
  primary.addEventListener("change", refresh);
  comparison.addEventListener("change", refresh);
  placeTrace();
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

export function diagnoseTool(machine) {
  return {
    id: "doc:diag-r01",
    title: b("DIAG-R01 · Casos de diagnóstico", "DIAG-R01 · Diagnostic cases"),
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
        if (!eligible.length) host.append(el("p", en ? "No cases are available in this catalog." : "Este catálogo no ofrece casos."));
        for (const scenario of eligible) {
          const entry = el("article");
          entry.dataset.engineeringEntity = "scenario:" + scenario.id;
          entry.append(el("h4", scenario.id + " · " + text(scenario.title, lang)));
          tools.appendReferences(entry, "scenario:" + scenario.id);
          const link = el("a", en ? "Open diagnostic Experience" : "Abrir Experience de diagnóstico");
          link.href = "../../index.html" + scenarioRoute(scenario);
          link.target = "_blank";
          link.rel = "noopener";
          entry.append(link);
          host.append(entry);
        }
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
