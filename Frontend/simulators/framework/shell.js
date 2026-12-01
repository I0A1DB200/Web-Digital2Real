import { mountDiagnostics } from "./diagnostics.js";
import { findScenario } from "./diagnostic-scenarios.js";
import { hardwareCard } from "./hardware.js";
import { engineeringGraph } from "./engineering.js";
import { levels, spaces } from "./contract.js";
import { localeStorage, readLocale } from "../../data/locale.js";

const labels = {
  es: {
    engineering: "Ingeniería", simulation: "Simulación", hardware: "Ingeniería de hardware",
    software: "Ingeniería de software", diagnostics: "Diagnóstico", project: "Ingeniería de proyecto",
    explore: "Explorar", operate: "Operar", diagnose: "Diagnosticar", close: "Cerrar",
    sequence: "Secuencia", event: "Evento actual", watch: "PLC Watch", trace: "Traza de señales",
    signal: "Señal", value: "Valor", origin: "Procedencia", time: "Tiempo", fullscreen: "Pantalla completa",
    unavailable: "Sin datos", available: "Disponible", partial: "Parcial", pending: "Pendiente",
    "not-applicable": "No aplicable", unsupported: "No soportado", simulated: "Simulada",
    recorded: "Registrada", derived: "Derivada", unknown: "Desconocida",
    references: "Referencias", release: "Estado de publicación",
  },
  en: {
    engineering: "Engineering", simulation: "Simulation", hardware: "Hardware Engineering",
    software: "Software Engineering", diagnostics: "Diagnostics", project: "Project Engineering",
    explore: "Explore", operate: "Operate", diagnose: "Diagnose", close: "Close",
    sequence: "Sequence", event: "Current event", watch: "PLC Watch", trace: "Signal trace",
    signal: "Signal", value: "Value", origin: "Origin", time: "Time", fullscreen: "Fullscreen",
    unavailable: "Unavailable", available: "Available", partial: "Partial", pending: "Pending",
    "not-applicable": "Not applicable", unsupported: "Unsupported", simulated: "Simulated",
    recorded: "Recorded", derived: "Derived", unknown: "Unknown",
    references: "References", release: "Publication status",
  },
};

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function localized(text, language) {
  return typeof text === "string" ? text : text?.[language];
}

function button(text, action) {
  const node = element("button", text);
  node.type = "button";
  node.addEventListener("click", action);
  return node;
}

export function mountEngineeringShell(adapter, { content, trace, viewportControls = [], project, diagnostic }) {
  const { manifest } = adapter;
  const graph = project && engineeringGraph(project, adapter.signalIds, adapter.entityIds);
  const references = id => [...new Set([...adapter.references(id), ...(graph?.related(id) ?? [])])];
  const requested = new URLSearchParams(location.search).get("lang");
  let language = ["en", "es"].includes(requested) ? requested : readLocale(localeStorage(), "es");
  const query = new URLSearchParams(location.search);
  const review = findScenario(query.get("scenario"));
  let active = review && review.machine === diagnostic?.machine ? "diagnostics" : "simulation";
  let live;
  const t = id => labels[language][id] ?? id;
  const shell = element("details");
  shell.dataset.d2rShell = "";
  const summary = element("summary");
  const nav = element("nav");
  const panel = element("section");
  panel.dataset.d2rPanel = "";
  const title = element("h2");
  title.id = "d2r-engineering-title";
  panel.setAttribute("aria-labelledby", title.id);
  const body = element("div");
  const close = button("", () => {
    shell.open = false;
    summary.focus();
  });
  const languages = element("div");
  for (const id of ["es", "en"]) {
    const control = button(id.toUpperCase(), () => {
      setLanguage(id);
    });
    control.dataset.d2rLang = id;
    languages.append(control);
  }
  const navigation = spaces.map(id => {
    const control = button("", () => {
      active = id;
      render();
    });
    control.dataset.engineeringSpace = id;
    nav.append(control);
    return [id, control];
  });
  panel.append(title, close, body);
  shell.append(summary, languages, nav, panel);
  document.body.append(shell);
  if (active === "diagnostics") shell.open = true;
  shell.addEventListener("keydown", event => {
    if (event.key === "Escape" && shell.open) {
      event.stopPropagation();
      close.click();
    }
  });

  function updateLabels() {
    shell.lang = language;
    summary.textContent = t("engineering");
    nav.setAttribute("aria-label", t("engineering"));
    close.textContent = t("close");
    for (const [id, control] of navigation) control.textContent = t(id);
    for (const control of languages.children) control.setAttribute("aria-pressed", String(control.dataset.d2rLang === language));
  }

  function diagnostics() {
    live = mountDiagnostics(body, { adapter, trace, language, appendReferences, diagnostic });
  }

  function goTo(target) {
    const entity = graph?.byId.get(target);
    active = entity?.space ?? (adapter.signalIds.includes(target) ? "diagnostics" : "hardware");
    render();
    const destination = body.querySelector(`[data-engineering-entity="${CSS.escape(target)}"]`);
    if (destination) {
      if (destination.tagName === "DETAILS") destination.open = true;
      for (let parent = destination.parentElement; parent && parent !== body; parent = parent.parentElement) {
        if (parent.tagName === "DETAILS") parent.open = true;
      }
      destination.tabIndex = -1;
      destination.focus({ preventScroll: true });
      destination.scrollIntoView({ block: "nearest" });
    }
  }

  function appendReferences(host, id) {
    for (const target of references(id)) {
      const entity = graph?.byId.get(target);
      const label = localized(entity?.title, language) ?? target;
      const link = button(label, () => goTo(target));
      link.dataset.engineeringRef = target;
      const relation = graph?.relation(id, target);
      if (relation?.source) link.title = relation.meaning + " · " + relation.source;
      host.append(link);
    }
  }

  function appendEntry(host, item) {
    const entry = element("article");
    if (item.id) entry.dataset.engineeringEntity = item.id;
    entry.append(element("h3", localized(item.title, language)));
    if (item.status) entry.append(element("p", t(item.status)));
    if (item.description) entry.append(element("p", localized(item.description, language)));
    for (const link of item.links ?? []) {
      const anchor = element("a", localized(link.title, language));
      anchor.href = localized(link.href, language);
      anchor.target = "_blank";
      anchor.rel = "noopener";
      entry.append(anchor);
    }
    if (item.action) entry.append(button(localized(item.action.title, language), () => {
      close.click();
      item.action.run(language);
    }));
    if (item.hardware) hardwareCard(entry, item.hardware, language);
    if (item.render) item.render(entry, language, { references, appendReferences });
    for (const child of item.items ?? []) appendEntry(entry, child);
    if (item.id) appendReferences(entry, item.id);
    host.append(entry);
  }

  function render() {
    live = undefined;
    title.textContent = t(active);
    for (const [id, control] of navigation) control.setAttribute("aria-current", id === active ? "page" : "false");
    body.replaceChildren(element("p", t(manifest.spaces[active])));
    const isDiagnostics = active === "diagnostics" && ["available", "partial"].includes(manifest.spaces.diagnostics);
    const isScenario = isDiagnostics && review?.machine === diagnostic?.machine && Boolean(review);
    if (isDiagnostics && !isScenario) diagnostics();
    if (active === "simulation") {
      const list = element("ol");
      for (const level of levels) {
        const item = element("li");
        item.append(button(t(level), () => {
          if (level === "operate") { close.click(); return; }
          if (level === "diagnose" && diagnostic) { goTo("doc:diag-r01"); return; }
          active = level === "explore" ? "hardware" : "diagnostics";
          render();
        }));
        list.append(item);
      }
      body.append(list);
      for (const control of viewportControls) {
        const node = button(localized(control.title, language), () => {
          control.run();
          if (control.pressed) node.setAttribute("aria-pressed", String(control.pressed()));
        });
        if (control.pressed) node.setAttribute("aria-pressed", String(control.pressed()));
        body.append(node);
      }
      if (document.fullscreenEnabled) body.append(button(t("fullscreen"), async () => {
        try {
          if (document.fullscreenElement) await document.exitFullscreen();
          else await document.documentElement.requestFullscreen();
        } catch (error) {
          const status = element("p", error.message);
          status.setAttribute("role", "status");
          body.append(status);
        }
      }));
    }
    for (const item of content[active] ?? []) appendEntry(body, item);
    if (isScenario) {
      body.append(element("h3", language === "en" ? "Nominal model readings" : "Lecturas del modelo nominal"));
      diagnostics();
    }
    if (active === "project") {
      body.append(element("h3", t("release")), element("p", `${manifest.maturity} · ${localized(manifest.publication, language)}`));
      body.append(element("p", localized(manifest.evidence, language)), element("p", localized(manifest.limitations, language)));
    }
  }

  function setLanguage(next) {
    if (next === language || !["es", "en"].includes(next)) return;
    language = next;
    updateLabels();
    render();
  }
  const events = new AbortController();
  window.addEventListener("message", event => {
    if (window.parent === window || event.source !== window.parent || event.origin !== location.origin ||
        event.data?.type !== "d2r-simulator-locale") return;
    setLanguage(event.data.locale);
  }, { signal: events.signal });
  if (window.parent !== window) {
    window.parent.postMessage({ type: "d2r-simulator-ready" }, location.origin);
  }
  updateLabels();
  render();
  const target = query.get("ref");
  if (review?.machine === diagnostic?.machine && review?.refs.includes(target)) goTo(target);
  const interval = window.setInterval(() => {
    if (shell.open) live?.();
  }, 500);
  window.addEventListener("pagehide", event => {
    if (event.persisted) return;
    events.abort();
    window.clearInterval(interval);
  });
  return shell;
}
