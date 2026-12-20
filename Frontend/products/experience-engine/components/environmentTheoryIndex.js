import { formatRoute } from "../../../navigation/labRoutes.js";

const factoryModules = [
  ["Electricidad", "Electricity", [
    "TH-01-ELECTRICAL-FOUNDATIONS",
    "TH-29-ELEC-SUPPLY-VOLTAGES",
    "TH-30-ELEC-OHM-AND-MEASUREMENT",
    "TH-04-ELECTRICAL-MEASUREMENT"
  ]],
  ["Lectura de planos", "Reading electrical drawings", [
    "TH-31-DRAWING-TYPES",
    "TH-32-DRAWING-SHEET",
    "TH-33-DRAWING-CROSS-REFERENCES"
  ]],
  ["Sensores e IO-Link", "Sensors and IO-Link", [
    "TH-03-INDUSTRIAL-SENSOR-WIRING",
    "TH-05-SENSOR-LANDSCAPE",
    "TH-06-PHOTOELECTRIC-SENSORS",
    "TH-07-SENSOR-ECOSYSTEM",
    "TH-26-IO-LINK-DEVICE-ARCHITECTURE"
  ]],
  ["Neumática", "Pneumatics", [
    "TH-16-PNEUMATIC-ENERGY",
    "TH-17-VALVES-ACTUATORS",
    "TH-18-PNEUMATIC-FLOW-CONTROL",
    "TH-19-ELECTRO-PNEUMATIC-DIAGNOSIS"
  ]],
  ["Motores, variadores y mando", "Motors, drives and control", [
    "TH-09-MOTORS",
    "TH-10-VARIABLE-FREQUENCY-DRIVES",
    "TH-13-COMMAND-STATE-FEEDBACK",
    "TH-14-CONTROL-AUTHORITY"
  ]],
  ["PLC, TIA Portal y HMI", "PLC, TIA Portal and HMI", [
    "TH-34-PLC-HARDWARE-DIAGNOSTICS",
    "TH-35-PLC-WATCH-TABLE",
    "TH-25-SEQUENCE-STATE-CONTROL",
    "TH-02-PLC-INPUTS-OUTPUTS",
    "TH-27-HMI-INFORMATION-ARCHITECTURE"
  ]],
  ["Redes industriales", "Industrial networks", [
    "TH-11-INDUSTRIAL-COMMUNICATIONS",
    "TH-12-PROFINET-FUNDAMENTALS",
    "TH-24-NETWORK-FAULT-BOUNDARY"
  ]],
  ["Seguridad de máquinas", "Machine safety", [
    "TH-20-MACHINE-SAFETY-FUNDAMENTALS",
    "TH-21-SAFETY-DEVICES-DUAL-CHANNELS",
    "TH-22-SAFETY-PLC-SAFE-FUNCTIONS",
    "TH-23-SAFETY-DIAGNOSIS-RESET"
  ]],
  ["Método de diagnóstico", "Troubleshooting methods", [
    "TH-08-INTERMITTENT-FAULTS",
    "TH-15-SYSTEMATIC-TROUBLESHOOTING",
    "TH-28-SYSTEM-LEVEL-CAUSAL-TROUBLESHOOTING"
  ]]
];

const instrumentationModules = [
  ["De la magnitud a la medida", "From physical quantity to measured value", [
    "TH-01-INST-MEASUREMENT-CHAIN", "TH-02-INST-MEASUREMENT-QUALITY", "TH-03-INST-CALIBRATION"
  ]],
  ["Señales analógicas", "Analog signals", [
    "TH-04-INST-CURRENT-LOOP", "TH-05-INST-LOOP-HEADROOM", "TH-06-INST-VOLTAGE-REFERENCE"
  ]],
  ["Sensores y criterios de detección", "Sensors and detection criteria", [
    "TH-07-INST-INDUCTIVE", "TH-08-INST-DISTANCE", "TH-09-INST-TEMPERATURE"
  ]],
  ["Respuesta y confirmación", "Response and feedback", [
    "TH-10-INST-RESPONSE-TIME", "TH-11-INST-POSITION-FEEDBACK"
  ]]
];

const networkModules = [
  ["Medio físico y direccionamiento", "Physical media and addressing", ["TH-01-NET-PHYSICAL-MEDIA", "TH-02-NET-TOPOLOGIES", "TH-03-NET-ADDRESSING"]],
  ["Redes de máquina", "Machine networks", ["TH-04-NET-CYCLIC-EXCHANGE", "TH-05-NET-PROFINET-IDENTITY"]],
  ["Del dato bruto al dato útil", "From raw data to useful values", ["TH-06-NET-MODBUS-REGISTERS", "TH-07-NET-TAG-MAPPING"]],
  ["Del PLC al SCADA con OPC UA", "From PLC to SCADA with OPC UA", ["TH-08-NET-OPCUA-NODES", "TH-09-NET-OPCUA-SUBSCRIPTIONS", "TH-10-NET-OPCUA-TIMESTAMPS"]],
  ["Diagnóstico por capas", "Layer-by-layer diagnosis", ["TH-11-NET-LAYERED-DIAGNOSIS"]]
];

const electricalModules = [
  ["Magnitudes y circuitos", "Electrical quantities and circuits", ["TH-01-ELEC-QUANTITIES", "TH-02-ELEC-SERIES-PARALLEL", "TH-03-ELEC-POWER-ENERGY"]],
  ["Corriente continua y alterna", "Direct and alternating current", ["TH-04-ELEC-DC-AC-RMS", "TH-05-ELEC-SUPPLY-VOLTAGES"]],
  ["Distribución y protecciones", "Distribution and protection", ["TH-06-ELEC-CONDUCTORS", "TH-07-ELEC-PROTECTIONS"]],
  ["Mando, potencia y motores", "Control, power and motors", ["TH-08-ELEC-CONTACTORS", "TH-09-ELEC-MOTOR-NAMEPLATE"]],
  ["Planos y medición", "Electrical drawings and measurement", ["TH-10-ELEC-TERMINAL-DRAWINGS", "TH-11-ELEC-VOLTAGE-READINGS"]]
];

const modulesByEnvironment = new Map([
  ["ENV-001", factoryModules],
  ["ENV-002", instrumentationModules],
  ["ENV-003", networkModules],
  ["ENV-004", electricalModules]
]);

export function groupTheoryLessons(sections, locale, environmentId = "ENV-001") {
  const modules = modulesByEnvironment.get(environmentId);
  if (!modules) return [];
  const spanish = locale === "es";
  const lessons = sections.map((section, index) => ({ index, id: section.id, title: section.title }));
  const mappedIds = new Set(modules.flatMap(([, , ids]) => ids));
  return [
    ...modules.map(([es, en, ids]) => ({
      title: spanish ? es : en,
      lessons: lessons.filter(lesson => ids.includes(lesson.id))
    })),
    {
      title: spanish ? "Lecturas complementarias" : "Further reading",
      lessons: lessons.filter(lesson => !mappedIds.has(lesson.id))
    }
  ].filter(group => group.lessons.length);
}

export function createTheoryIndex({ documentRef, environmentId, theory, locale, sectionIndex, select }) {
  const spanish = locale === "es";
  const groups = groupTheoryLessons(theory.sections, locale, environmentId);
  if (groups.length < 2) return null;
  const title = spanish ? "Índice por módulos" : "Module index";
  const panel = documentRef.createElement("details");
  panel.className = "environment-theory-index";
  const label = documentRef.createElement("summary");
  label.textContent = title;
  panel.appendChild(label);

  const nav = documentRef.createElement("nav");
  nav.setAttribute("aria-label", title);
  for (const group of groups) {
    const details = documentRef.createElement("details");
    const summary = documentRef.createElement("summary");
    summary.textContent = group.title;
    const count = documentRef.createElement("span");
    count.className = "environment-theory-index__count";
    const n = group.lessons.length;
    count.textContent = spanish ? `${n} ${n === 1 ? "lección" : "lecciones"}` : `${n} ${n === 1 ? "lesson" : "lessons"}`;
    summary.appendChild(count);
    details.appendChild(summary);
    if (group.lessons.some(lesson => lesson.index === sectionIndex)) details.open = true;

    const list = documentRef.createElement("ul");
    for (const lesson of group.lessons) {
      const row = documentRef.createElement("li");
      const link = documentRef.createElement("a");
      link.href = formatRoute({ view: "experience-lab", environmentId, theorySectionIndex: lesson.index });
      link.textContent = `${lesson.index + 1}. ${lesson.title}`;
      if (lesson.index === sectionIndex) link.setAttribute("aria-current", "page");
      link.addEventListener("click", event => {
        if (event?.ctrlKey || event?.metaKey || event?.altKey || event?.shiftKey) return;
        event?.preventDefault?.();
        panel.open = false;
        return select(lesson.index);
      });
      row.appendChild(link);
      list.appendChild(row);
    }
    details.appendChild(list);
    nav.appendChild(details);
  }
  panel.appendChild(nav);
  return panel;
}
