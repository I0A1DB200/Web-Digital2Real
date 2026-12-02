import { ioAddress } from "./hardware-design.js";

export const dossierRevision = "ENG-R02";

export function chapterSource(dossier, index, language) {
  const { hardware, software, requirements, tests, drawings, chapters, spec } = dossier;
  const en = language === "en";
  const l = (es, english) => en ? english : es;
  const doc = chapters[index];
  const checks = cases => cases.map(test => [
    `- ${test.id} · ${test.objective[language]} · ${test.status === "observed" ? l("Observado en el alcance indicado", "Observed in the stated scope") : l("Pendiente", "Pending")}.`,
    `  ${test.procedure[language]} ${test.expected[language]}`,
    test.observation?.[language] ? `  ${test.observation[language]}` : "",
  ].filter(Boolean).join("\n")).join("\n");
  const parts = hardware.parts.map(part => `- ${part.title[language]} · ${[part.manufacturer, part.model, part.order].filter(Boolean).join(" · ") || l("Referencia abierta", "Selection open")} · ${part.role[language]}`).join("\n");
  const io = hardware.io.map(row => {
    const bank = hardware.banks.find(candidate => candidate.id === row.bank);
    const device = hardware.parts.find(part => part.id === bank.hw);
    return `- ${row.tag} · ${ioAddress(bank, row.channel)} · ${row.type} · ${device?.title[language] ?? "—"} · ${row.title[language]}`;
  }).join("\n");
  const additional = [
    [l("Alcance del encargo", "Brief scope"), hardware.limitations[language],
      l("Entregables: diseño de referencia, fuentes PLC, planos y evidencia web. Consultar el capítulo 09 para el estado de entrega.", "Deliverables include reference design, PLC sources, drawings and web evidence. See chapter 09 for handover status.")],
    [l("Requisitos y criterios de aceptación", "Requirements and acceptance criteria"),
      requirements.map(req => `- ${req.id} · ${req.title[language]}: ${req.acceptance[language]}`).join("\n")],
    [l("Planos y límites de diseño", "Drawings and design boundaries"), hardware.limitations[language],
      drawings.map(sheet => `- ${sheet.id.replace("drawing:", "")} · ${sheet.title[language]} · ${sheet.limits[language]}`).join("\n")],
    [l("Equipo y asignación propuesta de E/S", "Equipment and proposed I/O allocation"), parts, io],
    [l("Seguridad y puntos de validación", "Safety and validation points"),
      ...requirements.filter(req => req.key === "SAFE").map(req => req.acceptance[language]),
      checks(tests.filter(test => test.type === "safety")),
      l("La representación didáctica no certifica una función Safety.", "The educational model does not certify a safety function.")],
    [l("Límite PLC y red", "PLC and network boundary"), software.spec.scope[language], hardware.network.logical[language],
      hardware.network.nodes.map(item => `- ${item.name} · ${item.ip} · ${item.interface[language]}`).join("\n")],
    [l("Bloques, función y dependencias", "Blocks, responsibilities and dependencies"),
      software.blocks.map(block => `- ${block.name} (${block.type}) · ${block.description[language]} · ${block.dependencies.join(", ") || "—"}`).join("\n"),
      l("Consultar las fuentes SCL y las notas de importación en SW-R01. Compilación TIA pendiente.", "Consult SW-R01 SCL sources and import notes. TIA compilation remains pending.")],
    [l("Plan de pruebas y estado", "Test plan and status"), checks(tests)],
    [l("Procedimiento de diagnóstico", "Troubleshooting procedure"),
      l("Registrar el estado y la procedencia en Watch. Comparar la variable con el mapa de E/S. Si el dato es desconocido, comprobar el límite de observación antes de inferir una avería.", "Record state and provenance in Watch. Compare the variable with the I/O map. For an unknown value, check the observation boundary before inferring a fault."),
      io, checks(tests.filter(test => test.type === "runtime-web"))],
    [l("Inventario de entrega", "Handover inventory"),
      dossier.register.map(item => `- ${item.id} · ${item.text[language]}`).join("\n"),
      l("Conservar fuentes, planos y registros del ZIP. Revisar brechas de compilación, comunicaciones, FAT, SAT y Safety antes de cualquier liberación física.", "Retain ZIP sources, drawings and records. Review compilation, communications, FAT, SAT and safety gaps before any physical release.")],
  ][index];
  return [
    `# ${String(index).padStart(2, "0")} · ${doc.title[language]}`,
    `${spec.id} · ${dossierRevision} · M1`,
    doc.objective[language], doc.body[language],
    `## ${additional[0]}`, ...additional.slice(1).filter(Boolean),
    `## ${l("Fuentes y limitaciones", "Sources and limitations")}`,
    doc.scope[language],
    l("Fuentes: ENG-R01, HW-R01 y SW-R01. Los identificadores de referencia remiten al registro de trazabilidad y a los archivos del ZIP.",
      "Sources: ENG-R01, HW-R01 and SW-R01. Reference identifiers resolve through the traceability register and ZIP files."),
    doc.refs.join(" · "),
  ].join("\n\n") + "\n";
}
