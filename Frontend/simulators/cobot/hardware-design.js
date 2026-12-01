import { bilingual as b } from "../framework/engineering.js";
import { designRevision, fieldIO, official, part } from "../framework/hardware-design.js";
import { cabinetParts, switchNode, viaSwitch } from "../framework/hardware-parts.js";

const siemens = (model, order, url, specs) => ({
  manufacturer: "Siemens", family: "SIMATIC S7-1500", model, order, power: "24 V DC",
  characteristics: specs, source: official(model + " · Siemens", url, order),
});
const concept = (id, category, title, role, reason, limits, options = {}) =>
  part(id, category, title, role, "conceptual", { reason, limits, ...options });
const io = (tag, title, bank, channel, hw, origin = "design", scene = null) =>
  fieldIO(tag, tag, title, bank, channel, hw, origin, {
    signal: origin === "design" ? null : tag, scene,
    block: origin === "design" ? null : "plc:cell-control",
  });

export const hardwareDesign = {
  revision: designRevision,
  drawings: [
    { id: "drawing:r01-electrical", file: "hw-r01-electrical.svg",
      title: b("HW-R01-E · Esquema eléctrico conceptual", "HW-R01-E · Conceptual electrical drawing"), hardware: ["hw:cabinet", "hw:supply", "hw:cpu"] },
    { id: "drawing:r01-field", file: "hw-r01-field.svg",
      title: b("HW-R01-F · Circuito de campo conceptual", "HW-R01-F · Conceptual field diagram"), hardware: ["hw:vacuum"] },
  ],
  notes: [
    { title: b("Cuadro y protecciones", "Cabinet and protection"), description: b(
      "Concepto: acometida y seccionamiento → ramal de potencia para robot y variador, y ramal SITOP → PLC, DI/DQ y captadores. PE y separación EMC. Dimensionar protecciones, potencia, disipación y bus de fondo con las fichas y datos de instalación.",
      "Concept: mains and isolation → power branch for robot and drive, and SITOP branch → PLC, DI/DQ and sensors. PE and EMC segregation. Size protection, power, heat and backplane against manuals and installation data.") },
    { title: b("Vacío, alcance y carga", "Vacuum, reach and payload"), description: b(
      "Para el estudio de agarre, F ideal = Δp × A efectiva. Aplicar margen por fugas, aceleración y orientación. Verificar carga total de herramienta y caja, centro de gravedad, inercia y alcance en las trayectorias PICK/PLACE.",
      "For the grip study, ideal F = pressure differential × effective area. Allow margin for leaks, acceleration and orientation. Verify combined tool/box load, center of gravity, inertia and reach along PICK/PLACE paths.") },
    { title: b("Alimentación de 24 V DC", "24 V DC supply"), description: b(
      "Criterio didáctico propuesto: I continua simultánea ≤ 0,8 × 5 A = 4 A. Calcular Σ(I de equipos + captadores + interfaces y bobinas simultáneas), comprobar picos y corriente por grupo/canal. 4 A es el presupuesto de diseño, no una medición; quedan fuera cargas de potencia.",
      "Proposed educational rule: continuous simultaneous current ≤ 0.8 × 5 A = 4 A. Sum equipment, sensor, interface and simultaneous coil currents, then check peaks and group/channel load. 4 A is a design budget, not a measurement; motive loads are excluded.") },
    { title: b("Aceptación de la referencia", "Reference acceptance"), description: b(
      "Primero verificar lista de canales, polaridad y consumo. Después compilar proyecto TIA, confirmar versiones y GSDML y efectuar ensayos controlados de E/S, pérdida de comunicación y reinicio. La validación de Safety, FAT y SAT requiere evidencias separadas.",
      "First review the channel list, polarity and load. Then compile the TIA project, confirm versions and GSDML, and run controlled I/O, communication-loss and restart tests. Safety validation, FAT and SAT require separate evidence.") },
  ],
  rack: b("Perfil S7-1500 · CPU y módulos centrales DI/DQ.", "S7-1500 mounting rail with CPU and central DI/DQ."),
  limitations: b("Configuración de referencia. El replay V1.9 no está conectado a los equipos ni transfiere E/S.", "Reference configuration. V1.9 replay is disconnected from the devices and transfers no I/O."),
  parts: [
    part("cpu", "control", b("CPU 1515-2 PN", "CPU 1515-2 PN"), b("Control de célula y enlace estándar con robot.", "Cell control and standard robot link."), "specified", {
      ...siemens("CPU 1515-2 PN", "6ES7515-2AM02-0AB0", "https://support.industry.siemens.com/cs/attachments/109767406/s71500_cpu1515_2_pn_manual_en-US_en-US.pdf", "CPU modular / modular CPU"),
      interfaces: "PROFINET X1 / X2",
      reason: b("Concreta la CPU 1515 del expediente. X1 se reserva a la red de célula; X2 queda sin asignar.", "Refines the dossier's CPU 1515. X1 is reserved for the cell network; X2 is unassigned."),
      limits: b("Revisar ciclo de vida, firmware, TIA, tarjeta de memoria y presupuesto del bus.", "Review lifecycle, firmware, TIA, memory card and backplane power budget."),
    }),
    part("memory", "control", b("SIMATIC Memory Card", "SIMATIC Memory Card"), b("Memoria de carga del PLC.", "PLC load memory."), "proposed", {
      manufacturer: "Siemens", family: "SIMATIC", model: "SMC 4 MB", order: "6ES7954-8LC04-0AA0",
      source: official("SIMATIC Memory Card · SiePortal", "https://sieportal.siemens.com/en-gb/products-services/detail/6ES7954-8LC04-0AA0", "6ES7954-8LC04-0AA0"),
      reason: b("Accesorio de la CPU. 4 MB son una selección inicial para evaluar.", "CPU accessory. 4 MB is an initial selection to evaluate."),
      limits: b("Confirmar tamaño con el proyecto y sus archivos antes de comprar.", "Confirm sizing against the project and its files before purchase."),
    }),
    part("input", "control", b("SM 521 · 16 DI", "SM 521 · 16 DI"), b("Entradas de captadores y realimentaciones.", "Sensor and feedback inputs."), "specified", {
      ...siemens("DI 16x24 V DC BA", "6ES7521-1BH10-0AA0", "https://sieportal.siemens.com/en-gb/products-services/detail/6ES75211BH100AA0", "16 DI · sinking"),
      interfaces: "DI 24 V DC · IEC 61131 type 3",
      reason: b("Cubrir captadores PNP y contactos acondicionados con reserva.", "Cover PNP sensors and conditioned contacts with spare capacity."),
      limits: b("Validar polaridades, comunes, bornes y filtrado por canal.", "Validate polarity, commons, terminals and channel filtering."),
    }),
    part("output", "control", b("SM 522 · 16 DQ", "SM 522 · 16 DQ"), b("Órdenes estándar a interfaces de potencia.", "Standard commands to power interfaces."), "specified", {
      ...siemens("DQ 16x24 V DC/0.5 A BA", "6ES7522-1BH10-0AA0", "https://sieportal.siemens.com/en-gb/products-services/detail/6ES75221BH100AA0", "16 DQ · 0.5 A/channel · 4 A/group"),
      interfaces: "DQ 24 V DC · sourcing",
      reason: b("Mandar interfaces interpuestas y dejar canales de ampliación.", "Command interposing interfaces and retain expansion channels."),
      limits: b("Confirmar corriente de grupo, picos y supresión inductiva; no asignado a Safety.", "Confirm group current, inrush and inductive suppression; not assigned to safety."),
    }),
    part("robot", "robotics", b("UR10e con controlador e-Series", "UR10e with e-Series controller"),
      b("Manipular las cajas con herramienta de vacío.", "Handle boxes with a vacuum tool."), "proposed", {
        manufacturer: "Universal Robots", family: "e-Series", model: "UR10e", interfaces: "PROFINET IO Device", scene: "3d:robot",
        source: official("UR10e · especificaciones", "https://www.universal-robots.com/manuals/EN/HTML/SW10_8/Content/prod-usr-man/complianceUR10e/H_g5_sections/appendix_g5/tech_spec_sheet.htm", "SW10.8"),
        reason: b("Conserva el robot de referencia y permite enlace estándar con PLC.", "Retains the reference robot and supports a standard PLC link."),
        limits: b("Variante de control, código de pedido, versión, GSDML y carga útil efectiva por verificar.", "Controller variant, order code, software, GSDML and effective payload remain open."),
      }),
    part("photoeye", "sensors", b("Fotocélula en PICK", "PICK photoeye"),
      b("Detectar caja disponible en la recogida.", "Detect a box available for pick."), "proposed", {
        manufacturer: "SICK", family: "W4", model: "WTB4S-3P2234VS10", order: "1058488", interfaces: "PNP", power: "24 V DC (design)",
        scene: "3d:photoeye",
        source: official("WTB4S-3P2234VS10 · SICK", "https://www.sick.com/media/pdf/0/50/950/dataSheet_WTB4S-3P2234VS10_1058488_en.pdf", "1058488"),
        reason: b("Candidato PNP para entrada estándar de 24 V.", "PNP candidate for a standard 24 V input."),
        limits: b("Ensayar con cajas reales. La traza no contiene DI_BoxSensor.", "Test with actual boxes. The trace lacks DI_BoxSensor."),
      }),
    concept("vacuum", "actuators", b("Pinza de vacío", "Vacuum gripper"),
      b("Sujetar la caja y confirmar agarre mediante vacuostato.", "Hold the box and confirm grip with a vacuum switch."),
      b("Ventosas, generación de vacío y electroválvula. Prever realimentación antes de mover.", "Suction cups, vacuum generation and solenoid control. Require grip feedback before movement."),
      b("Masa, permeabilidad, aceleración, centro de gravedad, parada y retención pendientes.", "Mass, permeability, acceleration, center of gravity, stop and holding behavior are unresolved."),
      { scene: "3d:vacuum" }),
    concept("conveyor", "actuators", b("Cinta de entrada y accionamiento", "Infeed conveyor and drive"),
      b("Acercar cajas a PICK.", "Bring boxes to PICK."),
      b("Variador con marcha discreta y señales de listo y fallo.", "Drive with discrete run, ready and fault signals."),
      b("Dimensionar motor, variador y frenado tras obtener carga, velocidad y ciclo.", "Size motor, drive and braking once load, speed and duty cycle are known."),
      { scene: "3d:conveyor" }),
    concept("pallet", "mechanical", b("Palé y zona de depósito", "Pallet and deposit area"),
      b("Posicionar palé y limitar el ciclo a presencia confirmada.", "Locate the pallet and gate the cycle on confirmed presence."),
      b("Topes repetibles y sensor de presencia nuevo. Se conservan nombres de PICK/PLACE.", "Repeatable stops plus a new presence sensor. PICK/PLACE names remain unchanged."),
      b("Ubicaciones del replay ilustrativas. Validar referencias, envolvente y tolerancias.", "Replay positions are illustrative. Validate frames, envelope and tolerances.")),
    concept("safety", "safety", b("Funciones Safety de célula", "Cell safety functions"),
      b("Atender atrapamiento, impacto, caída de carga y rearme.", "Address trapping, impact, falling load and restart."),
      b("Separar interfaz funcional PROFINET de las funciones de parada supervisadas. Elegir medidas según evaluación de riesgos.", "Keep the functional PROFINET interface separate from monitored stop functions. Select measures from the risk assessment."),
      b("Un cobot no acredita una aplicación colaborativa. No se declara PL, SIL ni categoría.", "A cobot does not establish a collaborative application. No achieved PL, SIL or category is claimed.")),
    ...cabinetParts(),
  ],
  modules: [{ slot: 1, hw: "hw:cpu" }, { slot: 2, hw: "hw:input" }, { slot: 3, hw: "hw:output" }],
  banks: [
    { id: "bank:sm521", hw: "hw:input", direction: "DI", byte: 0, capacity: 16, level: "24 V DC" },
    { id: "bank:sm522", hw: "hw:output", direction: "DQ", byte: 0, capacity: 16, level: "24 V DC" },
  ],
  io: [
    io("DI_BoxSensor", b("Caja disponible en PICK", "Box available at PICK"), "bank:sm521", 0, "photoeye", "unknown", "3d:photoeye"),
    io("DI_VacuumOk", b("Vacío confirmado", "Vacuum confirmed"), "bank:sm521", 1, "vacuum", "recorded", "3d:vacuum"),
    io("DI_DriveReady", b("Disponibilidad de cinta", "Drive ready"), "bank:sm521", 2, "conveyor"),
    io("DI_DriveFault", b("Fallo de accionamiento", "Drive fault"), "bank:sm521", 3, "conveyor"),
    io("DI_PalletPresent", b("Palé en depósito", "Pallet at deposit area"), "bank:sm521", 4, "pallet"),
    io("DQ_ConveyorRun", b("Orden de marcha", "Run request"), "bank:sm522", 0, "conveyor", "unknown", "3d:conveyor"),
    io("DQ_VacuumOn", b("Mando electroválvula de vacío", "Vacuum solenoid command"), "bank:sm522", 1, "vacuum", "unknown", "3d:vacuum"),
  ],
  network: {
    status: "proposed", subnet: "192.168.32.0/24",
    nodes: [
      { hw: "hw:cpu", name: "cb-plc", ip: "192.168.32.10", ports: 1, interface: b("X1 · Controlador PROFINET IO", "X1 · PROFINET IO controller") },
      { hw: "hw:robot", name: "cb-ur10e", ip: "192.168.32.20", ports: 1, interface: b("Controlador UR · Dispositivo PROFINET IO", "UR controller · PROFINET IO device") },
      switchNode("cb-switch"),
    ],
    links: [viaSwitch("cpu", 1, b("PROFINET IO, lado PLC", "PROFINET IO, PLC side")),
      viaSwitch("robot", 2, b("PROFINET IO, lado robot", "PROFINET IO, robot side"))],
    exchanges: [
      { from: "hw:cpu", to: "hw:robot", signals: ["DB_CommandId", "TargetPosition"], role: b("Solicitud de movimiento", "Motion request") },
      { from: "hw:robot", to: "hw:cpu", signals: ["RobotPhase", "DB_ResultId"], role: b("Confirmaciones lógicas", "Logical acknowledgments") },
    ],
    logical: b("La interfaz lógica del replay conserva CommandId, destino, fase y resultado. GSDML, registros de usuario, confirmaciones y watchdog físicos por verificar; sin offsets asignados.",
      "The logical replay contract retains command ID, target, phase and result. Physical GSDML, user registers, acknowledgments and watchdog are unverified; no offsets assigned."),
    guide: official("e-Series PROFINET · Universal Robots", "https://www.universal-robots.com/articles/ur/interface-communication/profinet-how-to-guide-e-series/", "e-Series · guide 20596"),
  },
};
