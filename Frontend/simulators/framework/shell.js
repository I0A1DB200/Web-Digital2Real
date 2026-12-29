import { workspaceIcon } from "./workspace-ui.js";
import { mountDiagnostics, scenarioContext } from "./diagnostics.js";
import { findScenario, scenarios } from "./diagnostic-scenarios.js";
import { hardwareCard } from "./hardware.js";
import { engineeringGraph } from "./engineering.js";
import { spaces } from "./contract.js";
import { localeStorage, readLocale, saveLocale } from "../../data/locale.js";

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

export function mountEngineeringShell(adapter, { content, viewportControls = [], project, diagnostic, presentation = {} }) {
  const { manifest } = adapter;
  const graph = project && engineeringGraph(project, adapter.signalIds, adapter.entityIds);
  const references = id => [...new Set([...adapter.references(id), ...(graph?.related(id) ?? [])])];
  const requested = new URLSearchParams(location.search).get("lang");
  let language = ["en", "es"].includes(requested) ? requested : readLocale(localeStorage(), "es");
  const query = new URLSearchParams(location.search);
  const review = findScenario(query.get("scenario"));
  let active = review && review.machine === diagnostic?.machine ? "hardware" : "simulation";
  let live;
  const t = id => labels[language][id] ?? id;
  const shell = element("div");
  shell.dataset.d2rShell = "workspace-v1";
  const header = element("header");
  const brandLink = element("a");
  brandLink.href = "../../index.html#engineering-notes";
  brandLink.target = "_top";
  const brand = element("img");
  brand.src = new URL("../../assets/brand/d2r-notebook-mark-light.svg", import.meta.url);
  brand.alt = "Digital2Real";
  brandLink.append(brand);
  const back = element("a");
  back.className = "d2r-catalog-return";
  back.href = "../../index.html#experience-lab";
  back.addEventListener("click", event => {
    if (window.parent === window) return;
    event.preventDefault();
    window.parent.postMessage({ type: "d2r-simulator-close" }, location.origin);
  });
  const machine = element("h1");
  const nav = element("nav");
  const panel = element("main");
  panel.dataset.d2rPanel = "";
  const title = element("h2");
  title.id = "d2r-engineering-title";
  panel.setAttribute("aria-labelledby", title.id);
  const body = element("div");
  const views = new Map();
  let selectedHardware;
  let pendingTarget;
  const drawingEntry = presentation.hardwareTabs?.[0];
  let selectedSoftware;
  const softwareSelection = {};
  const diagnosticSelection = {};
  let monitorSession = false;
  const scene = presentation.scene;
  const simulation = element("div");
  simulation.className = "d2r-simulation";
  const status = element("details");
  status.className = "d2r-status";
  const stateTitle = element("summary");
  const stateLabel = element("span");
  stateTitle.append(stateLabel);
  const statusSummary = element("div");
  statusSummary.className = "d2r-status-summary";
  statusSummary.append(...(presentation.statusSummary ?? []));
  status.append(stateTitle);
  if (presentation.status) status.append(presentation.status);
  const cameraHelp = scene && element("details");
  const controls = element("div");
  controls.className = "d2r-controls";
  const camera = element("div");
  camera.className = "d2r-control-row";
  for (const capability of viewportControls) {
    const control = button(localized(capability.title, language), () => {
      capability.run();
      if (capability.pressed) control.setAttribute("aria-pressed", String(capability.pressed()));
    });
    control.dataset.es = capability.title.es;
    control.dataset.en = capability.title.en;
    if (capability.pressed) control.setAttribute("aria-pressed", String(capability.pressed()));
    camera.append(control);
  }
  for (const control of controlsForCommands()) {
    const icon = workspaceIcon(control.dataset.command);
    icon.classList.add("d2r-command-icon");
    // Display only: the machines still update their own text and state.
    control.prepend(icon);
    if (control.dataset.command === "pause") {
      const resume = workspaceIcon("start");
      resume.classList.add("d2r-command-icon", "d2r-resume-icon");
      control.prepend(resume);
    }
  }
  function controlsForCommands() {
    return [presentation.machineControls, presentation.simulationControls]
      .flatMap(row => [...(row?.querySelectorAll("[data-command]") ?? [])]);
  }
  const presets = [presentation.cameraHome, ...(presentation.cameraControls?.querySelectorAll("[data-camera]") ?? [])].filter(Boolean);
  for (const control of presets) control.addEventListener("click", () => {
    for (const preset of presets) {
      preset.classList.toggle("active", preset === control);
      preset.setAttribute("aria-pressed", String(preset === control));
    }
  });
  presentation.cameraHome?.setAttribute("aria-pressed", "true");
  const groups = [
    [presentation.machineControls, "Máquina", "Machine"],
    [presentation.simulationControls, "Simulación", "Simulation"],
    [presentation.cameraControls ?? camera, "Vista", "View"],
  ];
  for (const [content, es, en] of groups) {
    if (!content?.children.length) continue;
    const group = element("fieldset");
    const caption = element("legend");
    caption.dataset.es = es;
    caption.dataset.en = en;
    group.append(caption, content);
    if (en === "View" && cameraHelp) group.append(cameraHelp);
    controls.append(group);
  }
  const compact = element("select");
  compact.addEventListener("change", () => selectSpace(compact.value));
  for (const id of spaces) compact.add(new Option(id, id));
  const selectSpace = id => {
    if (id !== active && active === "simulation") {
      monitorSession = id === "diagnostics" && presentation.isRunning?.();
      presentation.pause?.();
    } else if (active === "diagnostics" && id !== active) {
      presentation.pause?.();
      monitorSession = false;
    }
    active = id;
    render();
  };
  const languages = element("div");
  languages.className = "d2r-language";
  languages.setAttribute("role", "group");
  for (const id of ["es", "en"]) {
    const control = button(id.toUpperCase(), () => {
      setLanguage(id);
    });
    control.dataset.d2rLang = id;
    languages.append(control);
  }
  const navigation = spaces.map(id => {
    const control = button("", () => selectSpace(id));
    control.dataset.engineeringSpace = id;
    nav.append(control);
    return [id, control];
  });
  panel.append(title, body);
  header.append(brandLink, machine, nav, compact, languages, back);
  shell.append(header, panel);
  document.body.append(shell);

  function updateLabels() {
    brandLink.setAttribute("aria-label", language === "en" ? "Go to home" : "Ir al inicio");
    shell.lang = language;
    document.documentElement.lang = language;
    machine.textContent = localized(presentation.title, language) ?? manifest.id;
    back.replaceChildren(workspaceIcon("back"), document.createTextNode(language === "en" ? "Back to catalog" : "Volver al catálogo"));
    languages.setAttribute("aria-label", language === "en" ? "Language" : "Idioma");
    stateLabel.textContent = language === "en" ? "Machine status" : "Estado de máquina";
    compact.setAttribute("aria-label", language === "en" ? "Engineering space" : "Espacio de ingeniería");
    nav.setAttribute("aria-label", t("engineering"));
    for (const [id, control] of navigation) {
      const label = ["hardware", "software"].includes(id) ? id[0].toUpperCase() + id.slice(1) :
        id === "project" ? (language === "en" ? "Project" : "Proyecto") : t(id);
      control.replaceChildren(workspaceIcon(id), document.createTextNode(label));
    }
    for (const option of compact.options) option.textContent = t(option.value);
    for (const caption of controls.querySelectorAll("legend")) caption.textContent = caption.dataset[language];
    for (const control of languages.children) control.setAttribute("aria-pressed", String(control.dataset.d2rLang === language));
    for (const control of camera.children) control.textContent = control.dataset[language];
    for (const region of [presentation.status, presentation.machineControls, presentation.simulationControls, presentation.cameraControls, statusSummary]) {
      for (const label of region?.querySelectorAll("[data-es][data-en]") ?? []) label.textContent = label.dataset[language];
    }
    if (cameraHelp) cameraHelp.replaceChildren(element("summary", language === "en" ? "Camera help" : "Ayuda de cámara"),
      element("p", language === "en" ? "Drag to orbit. Scroll or pinch to zoom. Use arrow keys, +, − and Home when the scene has focus."
        : "Arrastra para orbitar. Usa la rueda o dos dedos para acercar. Con la escena enfocada usa flechas, +, − e Inicio."));
    presentation.setLanguage?.(language);
    for (const [control, icon] of [[presentation.cameraHome, "home"], ...presets.filter(control => control.dataset.camera).map(control => [control, control.dataset.camera]), [presentation.cameraTechnical, "technical"]]) {
      if (!control) continue;
      const label = icon === "home" ? (language === "en" ? "Home view" : "Vista general")
        : icon === "technical" ? (language === "en" ? "Technical view" : "Vista técnica")
        : (language === "en" ? control.dataset.titleEn : control.dataset.titleEs);
      control.classList.add("d2r-camera-button");
      control.replaceChildren(workspaceIcon(icon));
      control.setAttribute("aria-label", label);
      control.title = label;
    }
  }

  function goTo(target) {
    const entity = graph?.byId.get(target);
    if (["scenario", "experience"].includes(entity?.kind) || target === "doc:diag-r01") {
      const destination = findScenario(target.replace(/^scenario:/, "")) ??
        (entity?.kind === "experience" ? scenarios.find(item => "experience:" + item.experience === target) : null);
      const url = "../../index.html" + (destination ? "#experience-lab/scenario/" + destination.id : "#experience-lab");
      window.open(url, "_blank", "noopener");
      return;
    }
    const space = entity?.kind === "drawing" && drawingEntry ? "hardware" : entity?.space ?? (adapter.signalIds.includes(target) ? "diagnostics" : "hardware");
    if (space === "hardware") selectedHardware = target;
    if (space === "diagnostics") {
      if (adapter.signalIds.includes(target)) diagnosticSelection.inspected = target;
    }
    pendingTarget = target;
    views.get(space)?.nodes[0].remove();
    views.delete(space);
    selectSpace(space);
    pendingTarget = undefined;

    const destination = body.querySelector(`:scope > :not([hidden]) [data-engineering-entity="${CSS.escape(target)}"]`);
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
      const relatedPart = graph?.related(target).map(id => graph.byId.get(id)).find(item => item?.hardware);
      const legacy = { "plc:cell-control": ["Fuentes de control de célula", "Cell control sources"],
        "plc:sequence": ["Secuencia de referencia", "Reference sequence"] };
      const label = localized(entity?.title ?? relatedPart?.title, language) ??
        legacy[target]?.[language === "en" ? 1 : 0] ?? (adapter.signalIds.includes(target) ? target : undefined);
      if (!label || /^(3d|plc|hw|slot|net|bank|doc|scenario|experience):/.test(label)) continue;
      const link = button(label, () => goTo(target));
      link.className = "d2r-reference";
      link.dataset.engineeringRef = target;
      const relation = graph?.relation(id, target);
      if (relation?.source) link.title = relation.meaning + " · " + relation.source;
      host.append(link);
    }
  }

  function appendEntry(host, item, slots = {}) {
    const entry = element("article");
    if (item.id) entry.dataset.engineeringEntity = item.id;
    entry.append(element("h3", localized(item.title, language)));
    if (item.status && !item.hardware) entry.append(element("p", t(item.status)));
    if (item.description && !item.hardware) entry.append(element("p", localized(item.description, language)));
    for (const link of item.links ?? []) {
      const anchor = element("a", localized(link.title, language));
      anchor.href = localized(link.href, language);
      anchor.target = "_blank";
      anchor.rel = "noopener";
      entry.append(anchor);
    }
    if (item.action) entry.append(button(localized(item.action.title, language), () => {
      item.action.run(language);
    }));
    if (item.hardware) {
      hardwareCard(entry, item.hardware, language, presentation.hardwareDesign);
      if (item.hardware.scene && adapter.entityIds.includes(item.hardware.scene)) {
        entry.append(button(language === "en" ? "Locate in 3D" : "Localizar en 3D",
          () => presentation.select?.(item.hardware.scene, true)));
      }
    }
    if (item.render) item.render(entry, language, { references, appendReferences, name: id => localized(graph?.byId.get(id)?.title, language), ...slots });
    for (const child of item.items ?? []) appendEntry(entry, child);
    if (item.id && references(item.id).length) {
      if (item.hardware) {
        const links = element("details");
        links.append(element("summary", t("references")));
        appendReferences(links, item.id);
        entry.append(links);
      } else if (!item.primaryTree) appendReferences(entry, item.id);
    }
    host.append(entry);
  }

  function render() {
    live = undefined;
    title.textContent = t(active);
    for (const [id, control] of navigation) control.setAttribute("aria-current", id === active ? "page" : "false");
    shell.dataset.space = active;
    compact.value = active;
    const parked = views.get(active);
    if (parked) {
      for (const child of body.children) child.hidden = child !== parked.nodes[0];
      live = parked.live;
      live?.();
      if (parked.sceneSlot && scene) parked.sceneSlot.prepend(scene);
      return;
    }
    const root = element("div");
    root.className = "d2r-space d2r-" + active;
    for (const child of body.children) child.hidden = true;
    body.append(root);
    let sceneSlot;
    if (active === "simulation") {
      const area = element("div");
      area.className = "d2r-scene-layout";
      sceneSlot = area;
      if (scene) area.append(scene);
      if (presentation.status) {
        const panel = element("aside");
        panel.className = "d2r-status-region";
        panel.append(statusSummary, status);
        area.append(panel);
      }
      area.append(controls);
      simulation.replaceChildren(area);
      root.append(simulation);
    } else if (active === "hardware" || active === "software") {
      const tree = element("nav");
      tree.setAttribute("aria-label", t(active));
      const center = element("div");
      const inspector = element("aside");
      center.className = "d2r-center";
      inspector.className = "d2r-inspector";
      const entries = content[active] ?? [];
      let disclose;
      if (active === "software") {
        disclose = button(language === "en" ? "PLC explorer" : "Explorador PLC", () => {
          const open = root.dataset.explorer !== "open";
          root.dataset.explorer = open ? "open" : "closed";
          disclose.setAttribute("aria-expanded", String(open));
          if (open) tree.querySelector("button")?.focus();
        });
        disclose.className = "d2r-mobile-explorer";
        disclose.setAttribute("aria-expanded", "false");
        tree.id = "d2r-plc-explorer";
        disclose.setAttribute("aria-controls", tree.id);
        root.append(disclose);
      }
      function closeExplorer() {
        if (!disclose || root.dataset.explorer !== "open") return;
        root.dataset.explorer = "closed";
        disclose.setAttribute("aria-expanded", "false");
        center.tabIndex = -1;
        center.focus();
      }
      function show(item, focus = true) {
        inspector.replaceChildren();
        for (const control of tree.querySelectorAll("button")) control.setAttribute("aria-current", String(control.textContent === localized(item.title, language)));
        if (active === "hardware" && item.id) {
          selectedHardware = item.id;
          const sceneId = item.id.startsWith("3d:") ? item.id : item.hardware?.scene;
          if (sceneId) presentation.select?.(sceneId, focus);
        }
        const target = active === "hardware" ? inspector : center;
        if (active === "software") {
          center.replaceChildren();
          selectedSoftware = item;
        }
        const associated = active === "hardware" && item.id?.startsWith("3d:") ?
          references(item.id).map(id => graph?.byId.get(id)).find(entry => entry?.hardware) : null;
        if (associated) inspector.dataset.engineeringEntity = item.id;
        else delete inspector.dataset.engineeringEntity;
        appendEntry(target, associated ?? item, active === "software" ? { inspector, tree, target: pendingTarget, selection: softwareSelection, closeExplorer } : { target: pendingTarget });
        if (active === "software") {
          if (!inspector.hasChildNodes()) {
            inspector.append(element("h3", t("references")), element("p", localized(manifest.evidence, language)));
            if (item.id) appendReferences(inspector, item.id);
          }
        }
      }
      const requested = active === "hardware" ? selectedHardware : pendingTarget || selectedSoftware?.id;
      const locate = (items, id) => {
        for (const item of items) {
          if (item.id === id) return item;
          const nested = locate(item.items ?? [], id);
          if (nested) return nested;
        }
      };
      for (const item of entries) {
        if (item.primaryTree) continue;
        if (item.items?.length) {
          const category = element("details");
          category.append(element("summary", localized(item.title, language)));
          for (const member of item.items) category.append(button(localized(member.title, language), () => show(member)));
          if (item.items.some(member => member.id === requested)) category.open = true;
          tree.append(category);
          continue;
        }
        const control = button(localized(item.title, language), () => {
          show(item);
          if (!item.primaryTree) closeExplorer();
        });
        control.dataset.entry = item.id ?? "";
        tree.append(control);
      }
      if (active === "hardware" && scene) {
        sceneSlot = center;
        center.append(scene);
      }
      root.append(tree, center, inspector);
      if (active === "hardware" && review?.machine === diagnostic?.machine) {
        const context = element("section");
        context.className = "d2r-context";
        appendEntry(context, scenarioContext(diagnostic.machine));
        root.prepend(context);
      }
      const exact = requested && locate(entries, requested);
      const entity = requested && graph?.byId.get(requested);
      const initial = exact || (active === "software" && entity ? entries[0] : null) ||
        (entity?.title && !["drawing", "channel"].includes(entity.kind) ? entity : (active === "software" && selectedSoftware) ||
          entries.flatMap(item => item.items ?? []).find(item => item.hardware?.scene) ||
          entries.flatMap(item => item.items ?? []).find(item => item.hardware) || entries[0]);
      if (initial) {
        show(initial, Boolean(exact));
        const activeBranch = tree.querySelector('[aria-current="true"]')?.closest("details");
        if (activeBranch) activeBranch.open = true;
      }
      if (active === "hardware" && presentation.hardwareTabs?.length) {
        const tabs = element("details");
        tabs.append(element("summary", language === "en" ? "Engineering tools" : "Herramientas de ingeniería"));
        tabs.className = "d2r-hardware-tabs";
        const buttons = element("div");
        buttons.className = "d2r-tabbar";
        const detail = element("div");
        const tabControls = new Map();
        function open(item) {
          for (const [tab, control] of tabControls) control.setAttribute("aria-pressed", String(item === tab));
          detail.replaceChildren();
          appendEntry(detail, item, { target: requested });
          const group = detail.querySelector("details");
          if (group && group.parentElement === detail.firstElementChild) group.open = true;
        }
        for (const item of presentation.hardwareTabs) {
          const control = button(localized(item.title, language), () => open(item));
          control.setAttribute("aria-pressed", "false");
          tabControls.set(item, control);
          buttons.append(control);
        }
        tabs.append(buttons, detail);
        root.append(tabs);
        const context = entity?.kind === "drawing" ? drawingEntry :
          entity?.kind === "channel" ? presentation.hardwareTabs.at(-1) : null;
        if (context) {
          tabs.open = true;
          open(context);
        } else tabs.addEventListener("toggle", () => {
          if (tabs.open && !detail.hasChildNodes()) open(presentation.hardwareTabs.at(-1));
        });
      }
    } else if (active === "diagnostics" && ["available", "partial"].includes(manifest.spaces.diagnostics)) {
      let executionControl;
      if (presentation.isRunning && presentation.resume) {
        executionControl = button("", () => {
          if (!monitorSession) return;
          if (presentation.isRunning()) presentation.pause?.();
          else presentation.resume();
          live();
        });
        executionControl.className = "d2r-watch-execution";
      }
      function updateExecutionControl() {
        if (!executionControl) return;
        executionControl.hidden = !monitorSession;
        executionControl.disabled = presentation.canResume?.() === false && !presentation.isRunning();
        executionControl.textContent = presentation.isRunning()
          ? (language === "en" ? "Pause execution" : "Pausar ejecución")
          : (language === "en" ? "Resume execution" : "Reanudar ejecución");
      }
      const refresh = mountDiagnostics(root, { adapter, language, appendReferences, diagnostic, selection: diagnosticSelection, executionControl });
      live = () => { updateExecutionControl(); refresh(); };
      live();
    } else {
      for (const item of content[active] ?? []) appendEntry(root, item, { target: pendingTarget });
    }
    if (!root.hasChildNodes()) root.append(element("p", t(manifest.spaces[active])));
    views.set(active, { nodes: [root], live, sceneSlot });
  }

  function setLanguage(next) {
    if (next === language || !["es", "en"].includes(next)) return;
    language = next;
    saveLocale(localeStorage(), next);
    for (const view of views.values()) view.nodes[0].remove();
    views.clear();
    renderInitial();
    updateLabels();
  }
  const events = new AbortController();
  shell.addEventListener("keydown", event => {
    if (event.key === "Escape" && window.parent !== window && !event.defaultPrevented) {
      back.click();
    }
  }, { signal: events.signal });
  window.addEventListener("message", event => {
    if (window.parent === window || event.source !== window.parent || event.origin !== location.origin ||
        event.data?.type !== "d2r-simulator-locale") return;
    setLanguage(event.data.locale);
  }, { signal: events.signal });
  if (window.parent !== window) {
    window.parent.postMessage({ type: "d2r-simulator-ready" }, location.origin);
  }
  function renderInitial() {
    const requestedSpace = active;
    active = "simulation";
    render();
    if (requestedSpace !== active) {
      active = requestedSpace;
      render();
    }
  }
  renderInitial();
  updateLabels();
  const target = query.get("ref");
  if (review?.machine === diagnostic?.machine && review?.refs.includes(target)) goTo(target);
  const interval = window.setInterval(() => {
    live?.();
  }, 500);
  window.addEventListener("pagehide", event => {
    if (event.persisted) return;
    events.abort();
    window.clearInterval(interval);
  });
  return { element: shell, goTo, selectSpace };
}
