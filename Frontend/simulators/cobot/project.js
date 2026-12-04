import { notebookReference, experienceReference } from "../framework/learning.js";
import { bilingual as b, projectEntry as entry } from "../framework/engineering.js";
import dossier from "./dossier.js";

const part = (id, es, en, category, detail, links) => entry("hw:" + id, "hardware", "hardware", es, en, detail, { category, status: "partial", links });
export const layoutDrawing = "conceptual-layout.svg";

export const project = {
  nodes: [
    entry("note:architecture", "notebook", "software", "Nota de ingeniería relacionada", "Related engineering note",
      undefined, { links: [notebookReference("udt-driven-plc-design", b("Diseño PLC guiado por UDT", "UDT-driven PLC design"))] }),
    entry("ee:detection", "experience", "diagnostics", "Práctica relacionada de detección", "Related detection exercise",
      b("Caso independiente sobre detección fotoeléctrica. Se ejecuta en Experience Engine.", "Independent photoelectric detection case. It runs in Experience Engine."),
      { links: [experienceReference("ENV-001", "EXP-SENSOR-INTERMITTENT-002", b("Detección fotoeléctrica intermitente", "Intermittent photoelectric detection"))] }),
    part("photoeye", "Fotocélula de recogida", "Pick photoeye", "sensors", b("DI_BoxSensor está ausente en la traza V1.9.", "DI_BoxSensor is absent from the V1.9 trace.")),
    part("robot", "Robot UR10e", "UR10e robot", "robotics", b("Modelo identificado en el prototipo. Geometría y recorridos ilustrativos.", "Model identified in the prototype. Geometry and motion are illustrative."),
      [{ title: b("UR10e · Universal Robots", "UR10e · Universal Robots"), href: "https://www.universal-robots.com/manuals/EN/HTML/SW10_6/Content/prod-usr-man/preface/preface_UR10e_en.htm" }]),
    part("vacuum", "Conjunto de vacío", "Vacuum assembly", "actuators", b("El retorno de vacío está registrado. La orden de salida es desconocida.", "Vacuum feedback is recorded. The output command is unknown.")),
    part("conveyor", "Cinta de entrada", "Infeed conveyor", "actuators", b("DQ_ConveyorRun está ausente en la traza.", "DQ_ConveyorRun is absent from the trace.")),
    part("cpu", "SIMATIC S7-1515", "SIMATIC S7-1515", "control", b("Familia declarada en el prototipo. Referencia exacta y configuración pendientes.", "Family declared in the prototype. Exact order number and configuration are pending."),
      [{ title: b("SIMATIC S7-1500 · Siemens", "SIMATIC S7-1500 · Siemens"), href: "https://support.industry.siemens.com/cs/attachments/59191792/s71500_et200mp_system_manual_en-US_en-US.pdf" }]),
    entry("drawing:layout", "drawing", "project", "Disposición conceptual de paletizado", "Conceptual palletizing layout",
      b("Relación funcional entre recogida, robot y depósito. Sin escala ni datos de montaje.", "Functional relation between pick, robot and deposit. No scale or installation data."),
      { links: [{ title: b("Abrir lámina", "Open drawing"), href: layoutDrawing }] }),
    ...dossier.map(doc => ({ ...doc, kind: "document", space: "project" })),
    entry("req:replay", "requirement", "project", "D2R-CB-01 · Reproducción nominal", "D2R-CB-01 · Nominal replay",
      b("Decisión didáctica. Reproducir la traza congelada hasta seis cajas.", "Educational design decision. Replay the frozen trace through six boxes.")),
    entry("test:replay", "test", "project", "QA-CB-01 · Integridad de traza", "QA-CB-01 · Trace integrity",
      b("Regresión automática de 204 scans, 42 órdenes y seis cajas.", "Automated regression for 204 scans, 42 commands and six boxes.")),
    entry("plc:cell-control", "software", "software", "FB_CellControl", "FB_CellControl",
      b("Fuente SCL de referencia disponible en el explorador PLC.", "Reference SCL source available in the PLC explorer.")),
  ],
  edges: [
    ["plc:cell-control", "uses", "DI_BoxSensor"],
    ["plc:cell-control", "uses", "DI_VacuumOk"],

    ["drawing:layout", "depicts", "hw:robot"],
    ["drawing:layout", "depicts", "hw:conveyor"],
    ["doc:02", "describes", "drawing:layout"],
    ["plc:cell-control", "contextual", "note:architecture"],
    ["hw:photoeye", "contextual", "ee:detection"],
    ["hw:photoeye", "represents", "3d:photoeye"],
    ["hw:photoeye", "observes", "DI_BoxSensor"],
    ["hw:robot", "represents", "3d:robot"],
    ["hw:robot", "observes", "RobotPhase"],
    ["hw:vacuum", "represents", "3d:vacuum"],
    ["hw:vacuum", "observes", "DI_VacuumOk"],
    ["hw:vacuum", "observes", "DQ_VacuumOn"],
    ["hw:conveyor", "represents", "3d:conveyor"],
    ["hw:conveyor", "observes", "DQ_ConveyorRun"],
    ["doc:03", "describes", "hw:photoeye"],
    ["doc:03", "describes", "hw:cpu"],
    ["doc:01", "describes", "req:replay"],
    ["doc:05", "describes", "plc:cell-control"],
    ["test:replay", "verifies", "req:replay"],
    ["req:replay", "groundedIn", "DB_BoxesPlaced"],
  ],
};
