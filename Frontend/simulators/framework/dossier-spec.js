import { bilingual as b } from "./engineering.js";

export const group = (es, en, esText, enText, refs = []) => ({
  title: b(es, en), text: b(esText, enText), refs,
});

export const requirement = (key, es, en, reasonES, reasonEN, acceptES, acceptEN, targets, priority = "essential") => ({
  key, title: b(es, en), rationale: b(reasonES, reasonEN), acceptance: b(acceptES, acceptEN), targets, priority,
});

export const dossierChapters = [
  b("Encargo didáctico", "Client Brief"), b("Especificación funcional", "Functional Specification"),
  b("Diseño de ingeniería", "Engineering Design"), b("Hardware y E/S", "Hardware & I/O"),
  b("Ingeniería Safety", "Safety Engineering"), b("Arquitectura PLC", "PLC Architecture"),
  b("Programación", "Programming"), b("Proyecto y puesta en marcha", "Project & Commissioning"),
  b("Mantenimiento y diagnóstico", "Maintenance & Troubleshooting"), b("Entrega", "Project Handover"),
];

export function acceptanceCases(spec) {
  const test = (key, req, type, procedure, expected, tool, observation, evidenceScope) => ({
    key, req, type, objective: expected, procedure, expected, tool, observation, evidenceScope,
    evidence: observation ? (type === "runtime-web" ? "SW-R01 nominal-regression.json" : "ENG-R01 evidence / Blueprint Validator") : null,
    status: observation ? "observed" : "pending",
  });
  return [
    test("DOC", "DOC", "documentary",
      b("Comparar revisiones, títulos de planos y referencias en ES/EN. Descargar el expediente y comprobar inventario y nombres.",
        "Compare revisions, sheet titles and references in ES/EN. Download the dossier and check the inventory and names."),
      b("Siete planos y diez capítulos localizados; el paquete identifica fuentes y alcance.", "Seven sheets and ten localized chapters; package identifies sources and scope."),
      "Blueprint Validator / Chromium", spec.evidence.documents,
      b("Contrato web y contenido ENG-R01.", "ENG-R01 web contract and content.")),
    test("MAP", "IO", "static",
      b("Validar referencias de canal, dirección, borna funcional y tag contra HW-R01/SW-R01.",
        "Validate channel, address, functional terminal and tag against HW-R01/SW-R01."),
      b("Una borna funcional por canal asignado, sin direcciones duplicadas.", "One functional terminal per assigned channel, without address duplication."),
      "Blueprint Validator", spec.evidence.static,
      b("Estructura documental; los bornes físicos están pendientes.", "Document structure; physical terminals are pending.")),
    test("WEB", "NOM", "runtime-web", spec.webProcedure, spec.webExpected,
      "Chromium / Playwright", spec.evidence.web,
      b("Prueba del modelo web previa a ENG-R01; no implica ejecución SCL.", "Web model check before ENG-R01; does not imply SCL execution.")),
    test("PLC", "COM", "plc-simulation",
      b("Importar y compilar SW-R01 en entorno compatible. Simular E/S y rechazar confirmaciones antiguas antes de enlazar dispositivos.",
        "Import and compile SW-R01 in a compatible environment. Simulate I/O and reject stale acknowledgments before connecting devices."),
      b("Transacciones válidas y pérdidas de enlace tratadas como se especifica, con evidencia de compilación.",
        "Valid transactions and link losses handled as specified, with compilation evidence."),
      "TIA Portal / PLCSIM", null, b("Proyecto PLC y banco simulados.", "PLC project and simulated bench.")),
    test("FAT", "IO", "physical-fat",
      b("Con autorización y equipo competente, verificar documentación vigente y realizar pruebas de canal sin carga y pruebas funcionales controladas.",
        "With authorization and competent staff, verify current documentation and perform no-load channel checks and controlled functional tests."),
      b("Canales identificados, polaridad e interfaces verificadas y resultados documentados.", "Channels identified, polarity and interfaces verified, and results documented."),
      b("Banco FAT físico", "Physical FAT bench").en, null, b("Equipo de referencia ensamblado y revisión aprobada.", "Assembled reference equipment and approved revision.")),
    test("SAT", "COM", "physical-sat",
      b("Con revisión liberada y FAT aceptado, verificar interfaces de sitio y registrar comportamiento tras interrupción y recuperación.",
        "With a released revision and accepted FAT, verify site interfaces and record behavior after interruption and recovery."),
      b("Intercambio, instalación y recuperación conforme a criterios de sitio acordados.", "Exchange, installation and recovery meet agreed site criteria."),
      "SAT", null, b("Instalación de destino y criterios de sitio por definir.", "Target installation and site criteria to be defined.")),
    test("SAFE", "SAFE", "safety",
      b("Identificar peligros por tarea, validar las funciones seleccionadas y documentar parada, energía remanente y rearme con un especialista.",
        "Identify task hazards, validate selected functions, and document stopping, residual energy and restart with a specialist."),
      b("Funciones y criterios de seguridad aprobados mediante evaluación y evidencia competente.", "Safety functions and criteria approved through competent assessment and evidence."),
      "Safety validation", null, b("Validación separada del PLC de proceso y del simulador.", "Validation independent of the process PLC and simulator.")),
  ];
}
