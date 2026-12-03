import { dossierRevision } from "./engineering-r02.js";
import { workspaceIcon } from "./workspace-ui.js";
import { bilingual as b, engineeringGraph, projectEntry } from "./engineering.js";
import { drawingSVG, disciplines, engRevision, makeDrawings, terminalId } from "./engineering-drawings.js";
import { acceptanceCases, dossierChapters } from "./dossier-spec.js";
import { csv, ioAddress } from "./hardware-design.js";
import { hardwareCSV } from "./hardware.js";
import { softwareArchiveFiles } from "./software.js";
import { download, sourceArchive } from "./code-viewer.js";

const chapterId = index => "doc:" + String(index).padStart(2, "0");
const reqId = (prefix, key) => `req:${prefix}-ENG-${key}`;
const caseId = (prefix, key) => `test:${prefix}-ENG-${key}`;
const scope = b("Referencia didáctica específica de la máquina. Revisión preliminar, pendiente de liberación física.",
  "Machine-specific educational reference. Preliminary revision, pending physical release.");

export function makeEngineeringDossier(spec, hardware, software) {
  const drawings = makeDrawings(spec, hardware, software);
  const requirements = spec.requirements.map(item => ({ ...item, id: reqId(spec.prefix, item.key) }));
  const tests = acceptanceCases(spec).map(item => ({ ...item,
    id: caseId(spec.prefix, item.key), requirement: reqId(spec.prefix, item.req),
  }));
  const refs = [
    [chapterId(1), chapterId(9)], requirements.map(item => item.id),
    drawings.map(item => item.id), ["doc:hardware-design", ...drawings.filter(item => ["E02", "E03"].includes(item.suffix)).map(item => item.id)],
    [reqId(spec.prefix, "SAFE"), "drawing:" + spec.prefix + "-S01"],
    ["doc:sw-r01", "drawing:" + spec.prefix + "-N01"], ["doc:sw-r01", "sw:" + software.spec.controller],
    tests.map(item => item.id), ["sw:" + software.spec.controller, ...(spec.maintenance ?? [])],
    ["doc:hardware-design", "doc:sw-r01", reqId(spec.prefix, "DOC")],
  ];
  const chapters = spec.chapters.map((body, index) => ({
    id: chapterId(index), title: dossierChapters[index],
    objective: b("Estudiar " + dossierChapters[index].es.toLowerCase() + " del proyecto.",
      "Study the project's " + dossierChapters[index].en.toLowerCase() + "."),
    body, scope, revision: engRevision,
    refs: [...refs[index], ...(spec.chapterReferences?.[index] ?? []),
      ...(spec.notebook?.chapter === index ? [spec.notebook.id] : [])],
    source: index === 3 ? "HW-R01" : [5, 6].includes(index) ? "SW-R01 / HW-R01" : "ENG-R01 / HW-R01 / SW-R01",
  }));
  const terminals = hardware.io.map(row => {
    const bank = hardware.banks.find(item => item.id === row.bank);
    const address = ioAddress(bank, row.channel);
    return { id: terminalId(row), address, channel: row.id, tag: row.tag,
      label: "X-" + address.slice(1).replace(".", "-"), hardware: row.hw,
      tagId: software.tags.find(tag => tag.io === row.id)?.id };
  });
  const register = [
    { type: b("Revisión", "Revision"), id: "HW-R01", text: b("Base de selección, red y asignación de canales.", "Basis for selection, network and channel allocation.") },
    { type: b("Revisión", "Revision"), id: "SW-R01", text: b("Frontera de referencia PLC y tags.", "Reference PLC boundary and tags.") },
    { type: b("Cambio", "Change"), id: engRevision, text: b("Consolidación de planos, bornas de estudio y expediente sin cambio de proceso.", "Consolidation of drawings, study terminals and dossier without process changes.") },
    { type: b("Decisión", "Decision"), id: "DEC-01", text: b("Derivar bornas y tags de revisiones canónicas.", "Derive terminal references and tags from canonical revisions.") },
    { type: b("Riesgo", "Risk"), id: "RISK-01", text: b("Dimensionamiento, compatibilidad física y cableado pendientes. Revisar en ingeniería de detalle.", "Physical sizing, compatibility and wiring are pending. Review in detailed engineering.") },
    { type: b("Riesgo", "Risk"), id: "RISK-02", text: b("Compilación, pruebas de comunicaciones y validación Safety pendientes de entorno competente.", "Compilation, communication testing and safety validation await a competent environment.") },
  ];
  return { spec, hardware, software, drawings, requirements, tests, chapters, terminals, register };
}

export function withEngineeringDossier(project, dossier) {
  const entries = [
    ...dossier.chapters.map(chapter => projectEntry(chapter.id, "document", "project",
      chapter.id.slice(4) + " · " + chapter.title.es, chapter.id.slice(4) + " · " + chapter.title.en)),
    ...dossier.drawings.map(sheet => projectEntry(sheet.id, "drawing", "project", sheet.title.es, sheet.title.en)),
    ...dossier.terminals.map(terminal => projectEntry(terminal.id, "terminal", "project", terminal.label, terminal.label)),
    ...dossier.requirements.map(item => projectEntry(item.id, "requirement", "project", item.title.es, item.title.en)),
    ...dossier.tests.map(test => projectEntry(test.id, "test", "project", test.id, test.id)),
  ];
  const replaced = new Set(entries.map(item => item.id));
  const evidence = engRevision;
  const added = [
    ...dossier.chapters.flatMap(chapter => chapter.refs.map(ref => [chapter.id, ref.startsWith("note:") ? "contextual" : "documents", ref, evidence])),
    ...dossier.drawings.flatMap(sheet => sheet.refs.map(ref => [sheet.id, "shows", ref, sheet.source])),
    ...dossier.terminals.flatMap(terminal => [
      [terminal.id, "labelsChannel", terminal.channel, "HW-R01 / ENG-R01"],
      [terminal.id, "labelsChannel", terminal.tagId, "SW-R01 / ENG-R01"],
    ]),
    ...dossier.requirements.flatMap(req => req.targets.map(ref => [req.id, "specifiedBy", ref, evidence])),
    ...dossier.tests.map(test => [test.id, "verifies", test.requirement, evidence]),
  ];
  // Preserve prior types when two valid sources describe the same pair.
  const pairKey = ([a, , z]) => [a, z].sort().join("|");
  const seen = new Set(project.edges.map(pairKey));
  return {
    nodes: [...project.nodes.filter(item => !replaced.has(item.id)), ...entries],
    edges: [...project.edges, ...added.filter(edge => {
      const key = pairKey(edge);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })],
  };
}

export function validateEngineeringDossier(dossier, project, signals, scene) {
  const issues = [];
  const localized = value => typeof value?.es === "string" && value.es.trim() && typeof value.en === "string" && value.en.trim();
  if (dossier.chapters.length !== 10 || dossier.chapters.some((item, index) => item.id !== chapterId(index) ||
      ![item.title, item.objective, item.body, item.scope].every(localized) || !item.refs.length)) {
    issues.push("Incomplete or untranslated dossier");
  }
  if (dossier.drawings.length !== 7 || dossier.drawings.some((item, index) => item.page !== index + 1 ||
      item.pages !== 7 || ![item.title, item.legend, item.limits, item.status].every(localized) ||
      !item.groups.length || (item.diagram && (!item.diagram.nodes.length ||
        item.diagram.links.some(([from, to]) => from === to || !item.diagram.nodes[from] || !item.diagram.nodes[to]))) ||
      item.groups.some(group => !localized(group.title) || !localized(group.text)))) {
    issues.push("Incomplete or untranslated drawing set");
  }
  if (dossier.terminals.length !== dossier.hardware.io.length ||
      new Set(dossier.terminals.map(terminal => terminal.label)).size !== dossier.terminals.length ||
      dossier.terminals.some(terminal => !terminal.tagId)) issues.push("Terminal/canonical I/O mismatch");
  for (const req of dossier.requirements) {
    if (![req.title, req.rationale, req.acceptance].every(localized) || !req.targets.length ||
        !dossier.tests.some(test => test.requirement === req.id)) issues.push(`Missing requirement evidence: ${req.id}`);
  }
  for (const test of dossier.tests) {
    if (![test.objective, test.expected, test.procedure, test.evidenceScope].every(localized) ||
        (test.status === "observed" && (!localized(test.observation) || !test.evidence ||
        !["documentary", "static", "runtime-web"].includes(test.type)))) issues.push(`Invalid test claim: ${test.id}`);
  }
  try { engineeringGraph(project, signals, scene); }
  catch (error) { issues.push(error.message); }
  return issues;
}

const pretty = id => id?.replace(/^\w+:/, "") ?? "";

export function traceCoverage(project, graph, dossier) {
  const anchorIds = new Set([
    ...dossier.requirements, ...dossier.drawings, ...dossier.tests, ...dossier.chapters, ...dossier.terminals,
  ].map(item => item.id));
  const counts = new Map();
  const coverage = [...graph.byId.values()]
    .filter(item => ["requirement", "hardware", "terminal", "channel", "plctag", "software", "drawing", "scene", "test"].includes(item.kind))
    .map(item => {
      const direct = graph.related(item.id);
      const refs = direct.filter(id => anchorIds.has(id));
      const status = refs.length ? "direct" : direct.length ? "related" : "open";
      const tally = counts.get(item.kind) ?? { kind: item.kind, total: 0, direct: 0, related: 0, open: 0 };
      tally[status]++;
      tally.total++;
      counts.set(item.kind, tally);
      return { id: item.id, kind: item.kind, status, refs, direct };
    });
  return {
    counts: [...counts.values()],
    csv: csv([["ID", "Kind", "ENG-R01 coverage", "ENG-R01 refs", "Existing direct refs"],
      ...coverage.map(item => [item.id, item.kind, item.status, item.refs.join(" | "), item.direct.join(" | ")])]),
    edges: csv([["From", "Meaning", "To", "Source"], ...project.edges.map(([a, type, z, source]) =>
      [a, type, z, source ?? "HW-R01 / SW-R01 / existing project graph"])]),
  };
}

export const protocolLabels = {
  documentary: b("Documental", "Documentary"), static: b("Estática", "Static"),
  "runtime-web": b("Runtime web", "Web runtime"), "plc-simulation": b("Simulación PLC", "PLC simulation"),
  "physical-fat": b("FAT física", "Physical FAT"), "physical-sat": b("SAT física", "Physical SAT"),
  safety: b("Safety", "Safety"),
};

export function dossierFiles(dossier, graph, coverage) {
  const files = {};
  for (const lang of ["es", "en"]) {
    const en = lang === "en";
    for (const drawing of dossier.drawings) files[`drawings/${lang}/${pretty(drawing.id)}.svg`] = drawingSVG(drawing, lang);
    for (const doc of dossier.chapters) files[`dossier/${lang}/${pretty(doc.id)}.md`] =
      `# ${doc.title[lang]}\n\n${doc.revision} · ${doc.source}\n\n${doc.objective[lang]}\n\n${doc.body[lang]}\n\n${doc.scope[lang]}\n\n${doc.refs.join(" · ")}\n`;
    files[`register/${lang}/project-register.csv`] = csv([
      ["ID", en ? "Type" : "Tipo", en ? "Entry" : "Entrada"],
      ...dossier.register.map(item => [item.id, item.type[lang], item.text[lang]]),
    ]);
    files[`register/${lang}/requirements.csv`] = csv([
      ["ID", en ? "Requirement" : "Requisito", en ? "Priority" : "Prioridad", en ? "Rationale" : "Justificación",
        en ? "Acceptance" : "Aceptación", en ? "References" : "Referencias", en ? "Verification" : "Verificación",
        en ? "Status" : "Estado"],
      ...dossier.requirements.map(req => {
        const cases = dossier.tests.filter(test => test.requirement === req.id);
        return [req.id, req.title[lang], en ? req.priority : "esencial", req.rationale[lang], req.acceptance[lang],
          req.targets.join(" | "), cases.map(test => test.id).join(" | "), cases.every(test => test.observation) ? (en ? "observed" : "observado") : (en ? "pending" : "pendiente")];
      }),
    ]);
    files[`register/${lang}/protocols.csv`] = csv([
      ["ID", "Requirement ID", en ? "Type" : "Tipo", en ? "Initial conditions and scope" : "Condiciones iniciales y alcance",
        en ? "Objective" : "Objetivo", en ? "Procedure" : "Procedimiento", en ? "Expected" : "Esperado", en ? "Observed" : "Observado",
        en ? "Tool" : "Herramienta", en ? "Evidence" : "Evidencia", en ? "Status" : "Estado"],
      ...dossier.tests.map(test => [test.id, test.requirement, protocolLabels[test.type][lang], test.evidenceScope[lang],
        test.objective[lang], test.procedure[lang], test.expected[lang], test.observation?.[lang], test.tool, test.evidence,
        en ? test.status : test.status === "observed" ? "observado" : "pendiente"]),
    ]);
    files[`hardware/bom.${lang}.csv`] = hardwareCSV(dossier.hardware, "bom", lang, graph.related);
    files[`hardware/io.${lang}.csv`] = hardwareCSV(dossier.hardware, "io", lang, graph.related);
  }
  for (const [path, value] of Object.entries(softwareArchiveFiles(dossier.software))) files["software/" + path] = value;
  files["register/trace.csv"] = coverage.csv;
  files["register/relationships.csv"] = coverage.edges;
  files["hardware/network.json"] = JSON.stringify(dossier.hardware.network, null, 2) + "\n";
  files["hardware/rack.json"] = JSON.stringify({ revision: dossier.hardware.revision,
    rack: dossier.hardware.rack, modules: dossier.hardware.modules, banks: dossier.hardware.banks }, null, 2) + "\n";
  files["README.txt"] = `ENG-R01 · ${dossier.spec.id}\n${scope.es}\n${scope.en}\n\n` +
    Object.keys(files).sort().join("\n") + "\n";
  return files;
}

function node(tag, text) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  return el;
}

function button(label, action) {
  const item = node("button", label);
  item.type = "button";
  item.addEventListener("click", action);
  return item;
}

function record(entry, summary, details, tools) {
  const panel = node("details");
  panel.dataset.engineeringEntity = entry.id;
  panel.append(node("summary", summary));
  for (const detail of details) panel.append(node("p", detail));
  tools?.appendReferences(panel, entry.id);
  return panel;
}

export function dossierTool(dossier, legacy, project, graph) {
  const coverage = traceCoverage(project, graph, dossier);
  return {
    title: b("ENG-R01 · Expediente y planos", "ENG-R01 · Dossier and drawings"),
    render(host, lang, tools) {
      const en = lang === "en";
      host.dataset.engDossier = "";
      host.append(node("p", scope[lang]));
      host.append(button(en ? "Download ENG-R01 ZIP" : "Descargar ZIP ENG-R01", () =>
        download(`${dossier.spec.id}-ENG-R01.zip`, sourceArchive(dossierFiles(dossier, graph, coverage)))));
      host.append(button(en ? "Download trace matrix" : "Descargar matriz de trazabilidad", () =>
        download(`${dossier.spec.id}-trace.csv`, coverage.csv, "text/csv;charset=utf-8")));
      const chapters = node("details");
      chapters.dataset.engSection = "chapters";
      chapters.append(node("summary", en ? "Dossier 00–09" : "Expediente 00–09"));
      for (const doc of dossier.chapters) {
        const entry = record(doc, pretty(doc.id) + " · " + doc.title[lang],
          [`${doc.revision} · ${doc.source}`, doc.objective[lang], doc.scope[lang], doc.body[lang]], tools);
        const prior = legacy.find(item => item.id === doc.id);
        if (doc.id === "doc:07") {
          const list = node("ul");
          for (const item of dossier.register) list.append(node("li", `${item.id} · ${item.type[lang]} · ${item.text[lang]}`));
          entry.append(list);
        }
        if (prior?.action) entry.append(button(en ? "Open baseline document" : "Abrir documento de base", () => prior.action.run(lang)));
        chapters.append(entry);
      }
      host.append(chapters);
      const protocols = node("details");
      protocols.dataset.engSection = "protocols";
      protocols.append(node("summary", en ? "Requirements, protocols and coverage" : "Requisitos, protocolos y cobertura"));
      for (const req of dossier.requirements) {
        const tests = dossier.tests.filter(test => test.requirement === req.id);
        protocols.append(record(req, pretty(req.id) + " · " + req.title[lang], [
          en ? "D2R educational requirement · essential" : "Requisito didáctico D2R · esencial",
          req.rationale[lang], req.acceptance[lang],
          tests.every(test => test.observation) ? (en ? "Observed in stated scope" : "Observado en el alcance indicado") :
            (en ? "Further verification pending" : "Verificación adicional pendiente"),
          `${en ? "Verification" : "Verificación"} · ${tests.map(test => pretty(test.id)).join(", ")}`,
        ], tools));
      }
      for (const test of dossier.tests) {
        protocols.append(record(test, pretty(test.id) + " · " + protocolLabels[test.type][lang], [
          test.status === "observed" ? (en ? "Observed within stated scope" : "Observado en el alcance indicado") : (en ? "Pending" : "Pendiente"),
          test.objective[lang], test.evidenceScope[lang], test.procedure[lang], test.expected[lang], test.tool, test.evidence ?? "",
          test.observation?.[lang] ?? (en ? "No observation recorded." : "Sin resultado observado."),
        ], tools));
      }
      const table = node("table");
      table.createCaption().textContent = en ? "Trace coverage by entity type" : "Cobertura por tipo de entidad";
      const head = table.createTHead().insertRow();
      for (const label of en ? ["Type", "Total", "ENG-R01 direct", "Other links", "Open"]
        : ["Tipo", "Total", "Directo ENG-R01", "Otros enlaces", "Abierto"]) {
        const cell = node("th", label);
        cell.scope = "col";
        head.append(cell);
      }
      const body = table.createTBody();
      for (const stats of coverage.counts) {
        const row = body.insertRow();
        for (const value of Object.values(stats)) row.insertCell().textContent = value;
      }
      protocols.append(table);
      host.append(protocols);
      const terminals = node("details");
      terminals.append(node("summary", en ? "Functional terminals" : "Bornas funcionales"));
      for (const terminal of dossier.terminals) terminals.append(record(terminal, terminal.label + " · " + terminal.address,
        [terminal.tag, en ? "Study identifier; manufacturer terminal pending." : "Identificador de estudio; borna física pendiente."], tools));
      host.append(terminals);
    },
  };
}

export function drawingTool(dossier) {
  return {
    title: b("Explorador de planos ENG-R01", "ENG-R01 Drawing Explorer"),
    render(host, lang, tools) {
      const en = lang === "en";
      host.dataset.engDrawings = "";
      const discipline = node("select");
      discipline.setAttribute("aria-label", en ? "Drawing discipline" : "Disciplina de plano");
      discipline.append(new Option(en ? "All disciplines" : "Todas las disciplinas", ""));
      for (const [id, title] of Object.entries(disciplines)) discipline.append(new Option(title[lang], id));
      const search = node("input");
      search.type = "search";
      search.setAttribute("aria-label", en ? "Search drawing references" : "Buscar referencias de planos");
      const count = node("output");
      count.setAttribute("aria-live", "polite");
      host.append(discipline, search, count);
      const entries = [];
      for (const sheet of dossier.drawings) {
        const panel = record(sheet, pretty(sheet.id) + " · " + sheet.title[lang], [
          `${sheet.revision} · ${sheet.page}/${sheet.pages} · ${sheet.source}`, sheet.status[lang], sheet.legend[lang], sheet.limits[lang],
        ]);
        const viewport = node("div");
        viewport.className = "d2r-drawing-viewport";
        viewport.tabIndex = 0;
        viewport.setAttribute("role", "region");
        viewport.setAttribute("aria-label", sheet.title[lang]);
        let zoom = 100;
        const svg = drawingSVG(sheet, lang);
        const picture = node("img");
        picture.alt = sheet.title[lang] + " · " + sheet.legend[lang];
        const filename = `${pretty(sheet.id)}-${lang}.svg`;
        panel.addEventListener("toggle", () => {
          if (panel.open && !picture.hasAttribute("src")) {
            picture.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
          }
        });
        const zoomText = node("output", "100%");
        zoomText.setAttribute("aria-live", "polite");
        const magnify = delta => {
          zoom = Math.max(100, Math.min(400, zoom + delta));
          picture.style.width = zoom + "%";
          zoomText.textContent = zoom + "%";
        };
        panel.append(button(en ? "Zoom in" : "Ampliar", () => magnify(25)),
          button(en ? "Zoom out" : "Reducir", () => magnify(-25)), zoomText,
          button(en ? "Pan right" : "Desplazar a la derecha", () => viewport.scrollBy({ left: 160 })),
          button(en ? "Pan left" : "Desplazar a la izquierda", () => viewport.scrollBy({ left: -160 })),
          button(en ? "Download SVG" : "Descargar SVG", () => download(filename, svg, "image/svg+xml;charset=utf-8")),
          button(en ? "Print drawing" : "Imprimir plano", () => printDrawing(svg, sheet.title[lang])));
        viewport.append(picture);
        const details = node("details");
        details.dataset.drawingLinks = "";
        details.append(node("summary", en ? "Drawing references" : "Referencias del plano"));
        tools.appendReferences(details, sheet.id);
        panel.append(viewport, details);
        host.append(panel);
        entries.push({ panel, discipline: sheet.discipline,
          text: [sheet.id, sheet.title[lang], ...sheet.refs, ...sheet.groups.flatMap(group => [group.title[lang], group.text[lang]])].join(" ").toLowerCase() });
      }
      const filter = () => {
        const query = search.value.toLowerCase().trim();
        for (const entry of entries) entry.panel.hidden = !!((discipline.value && entry.discipline !== discipline.value) || !entry.text.includes(query));
        count.textContent = String(entries.filter(entry => !entry.panel.hidden).length);
      };
      discipline.addEventListener("change", filter);
      search.addEventListener("input", filter);
      filter();
    },
  };
}

function printDrawing(svg, title) {
  const frame = node("iframe");
  frame.title = title;
  frame.className = "d2r-print-frame";
  frame.addEventListener("load", () => {
    frame.contentWindow.addEventListener("afterprint", () => frame.remove(), { once: true });
    frame.contentWindow.print();
  }, { once: true });
  // SVG is assembled exclusively from XML-escaped canonical text.
  frame.srcdoc = `<!doctype html><meta charset=utf-8><style>@page{size:A3 portrait;margin:10mm}svg{max-width:100%;max-height:390mm;height:auto}</style>${svg}`;
  document.body.append(frame);
}

export function originalDrawingFiles(hardware, additional = []) {
  return [...new Set([...hardware.drawings.map(drawing => drawing.file), ...additional])]
    .map(path => [`original-drawings/${path}`, path]);
}

export function projectLibrary(dossier, project, graph, { image, legacy = [], historical = [], historicalAssets = [], originalDrawings = [], limitations } = {}) {
  const coverage = traceCoverage(project, graph, dossier);
  const files = dossierFiles(dossier, graph, coverage);
  const contextualDossier = dossierTool(dossier, legacy, project, graph);
  return {
    title: b("Biblioteca ENG-R02", "ENG-R02 library"),
    render(host, lang, tools) {
      const en = lang === "en";
      const hero = node("div");
      hero.className = "d2r-project-hero";
      const brief = node("div");
      brief.append(node("p", en ? "Project engineering records · ENG-R02 · M1" : "Documentos de ingeniería · ENG-R02 · M1"));
      if (limitations) brief.append(node("p", limitations[lang]));
      const notice = node("p");
      notice.setAttribute("role", "status");
      brief.append(notice);
      const get = async path => {
        const response = await fetch(path);
        if (!response.ok) throw new Error(path);
        return response;
      };
      const index = get("eng-r02/index.json").then(response => response.json()).catch(() => null);
      const pdf = async (language, name) => {
        const path = `eng-r02/${language}/${name}.pdf`;
        const details = (await index)?.[language]?.[name];
        const bytes = new Uint8Array(await (await get(path)).arrayBuffer());
        if (!details || bytes.length !== details.bytes || new TextDecoder().decode(bytes.subarray(0, 5)) !== "%PDF-") {
          throw new Error(path);
        }
        if (globalThis.crypto?.subtle) {
          const checksum = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
            byte => byte.toString(16).padStart(2, "0")).join("");
          if (checksum !== details.sha256) throw new Error(path);
        }
        return bytes;
      };
      const request = async (control, action) => {
        control.disabled = true;
        notice.textContent = "";
        try {
          await action();
        } catch (error) {
          notice.textContent = (en ? "Download unavailable. Required file could not be verified: "
            : "Descarga no disponible. No se pudo verificar el archivo requerido: ") + error.message;
        } finally {
          control.disabled = false;
        }
      };
      const downloadZip = button(en ? "Download ENG-R02 ZIP" : "Descargar ZIP ENG-R02", () => request(downloadZip, async () => {
        const bundle = { ...files };
        await Promise.all([...historical.flatMap(Object.values), ...historicalAssets].map(async path => {
          bundle["historical/" + path.replace(/^docs\/engineering\//, "")] = new Uint8Array(await (await get(path)).arrayBuffer());
        }));
        await Promise.all(originalDrawingFiles(dossier.hardware, originalDrawings).map(async ([name, path]) => {
          bundle[name] = new Uint8Array(await (await get(path)).arrayBuffer());
        }));
        await Promise.all(["es", "en"].flatMap(language => dossier.chapters.map(async doc => {
          const key = pretty(doc.id);
          bundle[`eng-r02/${language}/${key}.pdf`] = await pdf(language, key);
          bundle[`eng-r02/${language}/${key}.md`] = await (await get(`eng-r02/${language}/${key}.md`)).text();
        })));
        download(`${dossier.spec.id}-${dossierRevision}.zip`, sourceArchive(bundle));
      }));
      downloadZip.className = "d2r-primary";
      brief.append(downloadZip);
      hero.append(brief);
      if (image) {
        const photo = node("img");
        photo.className = "d2r-project-image";
        photo.src = image;
        photo.alt = "";
        hero.append(photo);
      }
      host.append(hero);
      const list = node("ul");
      list.className = "d2r-library";
      function fileRow(id, label, path, key) {
        const row = node("li");
        if (id) row.dataset.engineeringEntity = id;
        const name = key ? key + ".pdf" : path.split("/").at(-1);
        const type = name.split(".").at(-1).toUpperCase();
        const size = new Intl.NumberFormat(lang);
        const metadata = node("span");
        const action = button(en ? "Download" : "Descargar", () => request(action, async () => {
          const contents = key ? await pdf(lang, key) : files[path];
          download(name, contents, { PDF: "application/pdf", SVG: "image/svg+xml", CSV: "text/csv" }[type]);
        }));
        if (key) index.then(catalog => {
          const bytes = catalog?.[lang]?.[key]?.bytes;
          metadata.textContent = bytes ? `PDF · ${size.format(bytes)} B` : (en ? "PDF unavailable" : "PDF no disponible");
        });
        else metadata.textContent = `${type} · ${size.format(new TextEncoder().encode(files[path]).length)} B`;
        row.append(workspaceIcon("project"), node("strong", label), metadata, action);
        list.append(row);
      }
      for (const doc of dossier.chapters) fileRow(doc.id, pretty(doc.id) + " · " + doc.title[lang], null, pretty(doc.id));
      for (const drawing of dossier.drawings) fileRow(drawing.id, drawing.title[lang], `drawings/${lang}/${pretty(drawing.id)}.svg`);
      for (const [path, title] of [
        [`register/${lang}/requirements.csv`, en ? "Requirements" : "Requisitos"],
        [`register/${lang}/protocols.csv`, en ? "Test protocols" : "Protocolos de prueba"],
        ["register/trace.csv", en ? "Traceability matrix" : "Matriz de trazabilidad"],
        ["register/relationships.csv", en ? "Engineering relationships" : "Relaciones de ingeniería"],
      ]) fileRow(null, title, path);
      host.append(list);
      if (tools.target && !list.querySelector(`[data-engineering-entity="${CSS.escape(tools.target)}"]`)) {
        const context = node("details");
        context.open = true;
        context.append(node("summary", en ? "Referenced record" : "Registro referenciado"));
        contextualDossier.render(context, lang, tools);
        host.append(context);
      }
    },
  };
}
