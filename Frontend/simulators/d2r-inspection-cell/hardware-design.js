import { bilingual as b } from "../framework/engineering.js";
import { designRevision, fieldIO, official, part } from "../framework/hardware-design.js";
import { cabinetParts, switchNode, viaSwitch } from "../framework/hardware-parts.js";

const photoSource = official("SICK W4 · ficha WTB4S-3P2234VS10", "https://www.sick.com/media/pdf/0/50/950/dataSheet_WTB4S-3P2234VS10_1058488_en.pdf", "1058488");
const photos = (id, title, scene) => part(id, "sensors", title, b("Detectar presencia de pieza.", "Detect part presence."), "proposed", {
  manufacturer: "SICK", family: "W4", model: "WTB4S-3P2234VS10", order: "1058488", interfaces: "PNP",
  power: "24 V DC (diseño / design)", source: photoSource, scene,
  reason: b("Variante PNP candidata para entrada estándar de 24 V.", "PNP candidate for a standard 24 V input."),
  limits: b("Ensayar distancia, reflectancia, fijación y tiempos con piezas límite.", "Test distance, reflectivity, mounting and timing with limit samples."),
});
const concept = (id, category, title, role, reason, limits, options = {}) =>
  part(id, category, title, role, "conceptual", { reason, limits, ...options });
const live = (tag, title, bank, channel, hw, scene = null) =>
  fieldIO(tag, tag, title, bank, channel, hw, "simulated", { signal: tag, scene });
const extra = (tag, title, bank, channel, hw) =>
  fieldIO(tag, tag, title, bank, channel, hw, "design");

export const hardwareDesign = {
  revision: designRevision,
  drawings: [
    { id: "drawing:r01-electrical", file: "hw-r01-electrical.svg",
      title: b("HW-R01-E · Esquema eléctrico conceptual", "HW-R01-E · Conceptual electrical drawing"), hardware: ["hw:cabinet", "hw:supply", "hw:cpu"] },
    { id: "drawing:r01-field", file: "hw-r01-field.svg",
      title: b("HW-R01-F · Circuito de campo conceptual", "HW-R01-F · Conceptual field diagram"), hardware: ["hw:air", "hw:valves", "hw:pusher"] },
  ],
  notes: [
    { title: b("Cuadro eléctrico conceptual", "Conceptual electrical cabinet"), description: b(
      "Acometida y protecciones → ramal de potencia para variador y ramal de control SITOP 24 V → PLC, HMI, cámara, captadores e interfaces. Separar canaletas de potencia y señal; prever acceso de mantenimiento. Calcular cortocircuito, cargas, caída de tensión, disipación y EMC.",
      "Mains and protection → drive power branch and 24 V SITOP control branch → PLC, HMI, camera, sensors and interfaces. Separate signal and power ducts; allow maintenance access. Calculate short-circuit current, loads, voltage drop, heat and EMC.") },
    { title: b("Circuito neumático conceptual", "Conceptual pneumatic circuit"), description: b(
      "Aire de planta → preparación y señal de presión → dos válvulas 5/2 de mando simple → cilindros de doble efecto. C02 incorpora dos finales. Fuerza de avance ideal = presión efectiva × área de émbolo; corregir por fricción y contrapresión. Para retroceso descontar el área del vástago. Validar caudal, carrera, retención y energía residual.",
      "Plant air → preparation and pressure sensing → two single-solenoid 5/2 valves → double-acting cylinders. C02 has two end sensors. Ideal extension force = effective pressure × piston area; account for friction and back pressure. Subtract rod area for retraction. Validate flow, stroke, holding and stored energy.") },
    { title: b("Alimentación de 24 V DC", "24 V DC supply"), description: b(
      "Criterio didáctico propuesto: I continua simultánea ≤ 0,8 × 5 A = 4 A. Calcular Σ(I de equipos + captadores + interfaces y bobinas simultáneas), comprobar picos y corriente por grupo/canal. 4 A es el presupuesto de diseño, no una medición; quedan fuera cargas de potencia.",
      "Proposed educational rule: continuous simultaneous current ≤ 0.8 × 5 A = 4 A. Sum equipment, sensor, interface and simultaneous coil currents, then check peaks and group/channel load. 4 A is a design budget, not a measurement; motive loads are excluded.") },
    { title: b("Aceptación de la referencia", "Reference acceptance"), description: b(
      "Primero verificar lista de canales, polaridad y consumo. Después compilar proyecto TIA, confirmar versiones y GSDML y efectuar ensayos controlados de E/S, pérdida de comunicación y reinicio. La validación de Safety, FAT y SAT requiere evidencias separadas.",
      "First review the channel list, polarity and load. Then compile the TIA project, confirm versions and GSDML, and run controlled I/O, communication-loss and restart tests. Safety validation, FAT and SAT require separate evidence.") },
  ],
  rack: b("CPU compacta, E/S integradas. Posición 1 didáctica.", "Compact CPU with onboard I/O. Educational position 1."),
  limitations: b("Arquitectura propuesta. No hay proyecto TIA, cableado ni verificación física.", "Proposed architecture. No TIA project, wiring or physical verification."),
  parts: [
    part("cpu", "control", b("CPU 1214C DC/DC/DC", "CPU 1214C DC/DC/DC"),
      b("Control secuencial y red industrial.", "Sequence control and industrial network."), "specified", {
        manufacturer: "Siemens", family: "SIMATIC S7-1200", model: "CPU 1214C DC/DC/DC", order: "6ES7214-1AG40-0XB0",
        power: "24 V DC", interfaces: "PROFINET", characteristics: "14 DI · 10 DQ · 2 AI",
        source: official("S7-1200 · catálogo Siemens", "https://mall.industry.siemens.com/tstcloud/Api/Catalog/ExportInformation?catalogItemId=S7_1200&lang=en", "6ES7214-1AG40-0XB0"),
        reason: b("La E/S integrada cubre la asignación; no se requiere expansión inicial.", "Onboard I/O covers the allocation; no initial expansion is needed."),
        limits: b("Sin AO asignadas. Las 2 AI quedan libres. Verificar revisión, firmware y entorno de ingeniería.", "No assigned AO. Both AI are unused. Verify revision, firmware and engineering environment."),
      }),
    photos("sensor-feed", b("Fotocélula de entrada", "Infeed photoeye"), "3d:DI_MagazinePart"),
    photos("sensor-inspection", b("Presencia en visión", "Presence at vision"), "3d:DI_InspectionPresent"),
    photos("sensor-position", b("Posición ante expulsor", "Position at pusher"), "3d:DI_RejectPosition"),
    photos("sensor-exit-a", b("Detección salida A", "Exit A detection"), "3d:DI_ExitA"),
    photos("sensor-exit-b", b("Detección salida B", "Exit B detection"), "3d:DI_ExitB"),
    concept("pusher-sensors", "sensors", b("Finales de carrera C02", "C02 end sensors"),
      b("Confirmar extendido y retraído.", "Confirm extended and retracted."),
      b("Propuesta de dos sensores magnéticos PNP de 24 V.", "Proposed pair of 24 V PNP magnetic sensors."),
      b("Elegir según ranura, imán y carrera del cilindro.", "Select against cylinder groove, magnet and stroke."), { quantity: 2 }),
    concept("conveyor", "actuators", b("Cinta y accionamiento", "Conveyor and drive"),
      b("Transportar y detener la pieza para inspección.", "Transport and stop the part for inspection."),
      b("Motorreductor con variador y mando discreto mediante interfaz.", "Gearmotor and drive with discrete command via an interface."),
      b("Datos de masa, velocidad, relación, frenado y alimentación pendientes.", "Mass, speed, gear ratio, braking and supply data are pending.")),
    concept("feeder", "mechanical", b("Alimentador neumático", "Pneumatic feeder"),
      b("Separar y entregar una pieza.", "Separate and deliver one part."),
      b("Cilindro de doble efecto con válvula direccional y confirmación añadida de origen.", "Double-acting cylinder with directional valve and added home confirmation."),
      b("Carrera, fuerza, caudal, retención y comportamiento sin energía pendientes.", "Stroke, force, flow, retention and de-energized behavior are pending.")),
    part("pusher", "mechanical", b("Expulsor C02", "C02 pusher"),
      b("Desviar el producto a la salida A.", "Divert the product to exit A."), "proposed", {
        manufacturer: "Festo", family: "ADN", model: "ADN · diámetro/carrera pendientes",
        source: official("ADN · Festo", "https://www.festo.com/gb/en/p/compacte-cilinder-dubbelwerkend-id_ADN", "ADN"),
        reason: b("Cilindro compacto de doble efecto y confirmaciones de posición.", "Compact double-acting cylinder with position feedback."),
        limits: b("Calcular fuerza con presión efectiva y fricción. No se fija carrera ni referencia exacta.", "Size force from effective pressure and friction. Stroke and exact order code are open."),
      }),
    concept("air", "mechanical", b("Preparación de aire", "Air preparation"),
      b("Filtrar y regular aire para alimentador y expulsor.", "Filter and regulate air for feeder and pusher."),
      b("Dos ramales de actuadores. Seleccionar regulación y detección de baja presión.", "Two actuator branches. Select regulation and low pressure indication."),
      b("6 bar nominales como hipótesis de estudio; caudal pico y función de descarga por validar.", "6 bar nominal as a study assumption; peak flow and exhaust function require verification.")),
    concept("valves", "actuators", b("Electroválvulas direccionales", "Directional solenoid valves"),
      b("Conmutar los cilindros de doble efecto.", "Switch double-acting cylinders."),
      b("Dos válvulas 5/2 de mando simple para la asignación preliminar; interfaz de bobina interpuesta.", "Two single-solenoid 5/2 valves for preliminary allocation; interposed coil interface."),
      b("Evaluar posición de resorte, energía residual y riesgos antes de elegir la variante.", "Assess spring position, residual energy and risks before selecting the variant."), { quantity: 2 }),
    part("vision", "sensors", b("Sistema de visión In-Sight 2800", "In-Sight 2800 vision system"),
      b("Inspeccionar el patrón de orificios.", "Inspect the hole pattern."), "proposed", {
        manufacturer: "Cognex", family: "In-Sight", model: "2800 series", power: "24 V DC (diseño / design)", interfaces: "PROFINET",
        source: official("In-Sight 2800 · Cognex", "https://support.cognex.com/en/products/in-sight-2800", "2800 support and PROFINET documentation"),
        reason: b("Cámara inteligente con iluminación integrada candidata; ensayar contraste y campo de visión.", "Smart camera with candidate integrated lighting; test contrast and field of view."),
        limits: b("Óptica, variante, job y GSDML pendientes. El navegador no procesa imágenes.", "Optics, variant, job and GSDML are pending. The browser does not process images."),
      }),
    part("hmi", "hmi", b("Panel KTP700 Basic PN", "KTP700 Basic PN panel"),
      b("Mostrar estados, contadores y mandos de operación.", "Present states, counters and operating controls."), "specified", {
        manufacturer: "Siemens", family: "SIMATIC Basic Panels", model: "KTP700 Basic", order: "6AV2123-2GB03-0AX0",
        power: "24 V DC", interfaces: "PROFINET Ethernet",
        source: official("KTP700 Basic · SiePortal", "https://sieportal.siemens.com/en-bg/products-services/detail/6AV2123-2GB03-0AX0?tree=CatalogTree", "6AV2123-2GB03-0AX0"),
        reason: b("Teclas y pantalla táctil para operación local y diagnóstico.", "Keys and touch screen for local operation and diagnosis."),
        limits: b("Proyecto WinCC, roles y puesta en marcha pendientes; STOP operativo no es parada de emergencia.", "WinCC project, roles and commissioning are pending; operational STOP is not an emergency stop."),
      }),
    concept("safety", "safety", b("Protección y parada de emergencia", "Guarding and emergency stop"),
      b("Reducir exposición a atrapamiento y energía neumática.", "Reduce exposure to trapping and pneumatic energy."),
      b("Resguardos y función de parada supervisada, con prevención de rearranque. Evaluar descarga y retención.", "Guarding and monitored stop with restart prevention. Assess exhaust and retention."),
      b("Sin PL, SIL ni categoría aprobados. SafetyReady sigue siendo virtual.", "No achieved PL, SIL or category. SafetyReady remains virtual.")),
    ...cabinetParts(),
  ],
  modules: [{ slot: 1, hw: "hw:cpu" }],
  banks: [
    { id: "bank:cpu-di", hw: "hw:cpu", direction: "DI", byte: 0, capacity: 14, level: "24 V DC" },
    { id: "bank:cpu-dq", hw: "hw:cpu", direction: "DQ", byte: 0, capacity: 10, level: "24 V DC" },
  ],
  io: [
    live("DI_MagazinePart", b("Pieza disponible", "Part available"), "bank:cpu-di", 0, "sensor-feed", "3d:DI_MagazinePart"),
    live("DI_InspectionPresent", b("Pieza ante cámara", "Part at camera"), "bank:cpu-di", 1, "sensor-inspection", "3d:DI_InspectionPresent"),
    live("DI_RejectPosition", b("Posición de expulsión", "Pusher position"), "bank:cpu-di", 2, "sensor-position", "3d:DI_RejectPosition"),
    live("DI_PusherRetracted", b("C02 retraído", "C02 retracted"), "bank:cpu-di", 3, "pusher-sensors", "3d:DI_PusherRetracted"),
    live("DI_PusherExtended", b("C02 extendido", "C02 extended"), "bank:cpu-di", 4, "pusher-sensors", "3d:DI_PusherExtended"),
    live("DI_ExitA", b("Pieza en A", "Part at A"), "bank:cpu-di", 5, "sensor-exit-a", "3d:DI_ExitA"),
    live("DI_ExitB", b("Pieza en B", "Part at B"), "bank:cpu-di", 6, "sensor-exit-b", "3d:DI_ExitB"),
    extra("DI_DriveReady", b("Drive disponible", "Drive ready"), "bank:cpu-di", 7, "conveyor"),
    extra("DI_DriveFault", b("Fallo de drive", "Drive fault"), "bank:cpu-di", 8, "conveyor"),
    extra("DI_FeederHome", b("Alimentador en origen", "Feeder at home"), "bank:cpu-di", 9, "feeder"),
    extra("DI_AirPressureOK", b("Presión de control disponible", "Control pressure available"), "bank:cpu-di", 10, "air"),
    live("DO_ConveyorRun", b("Orden de marcha", "Run request"), "bank:cpu-dq", 0, "conveyor"),
    live("DO_FeederValve", b("Mando preliminar de alimentador", "Preliminary feeder command"), "bank:cpu-dq", 1, "valves"),
    live("DO_PusherValve", b("Mando preliminar de expulsor", "Preliminary pusher command"), "bank:cpu-dq", 2, "valves"),
  ],
  network: {
    status: "proposed", subnet: "192.168.31.0/24",
    nodes: [
      { hw: "hw:cpu", name: "ic-plc", ip: "192.168.31.10", ports: 1, interface: b("Controlador PROFINET", "PROFINET controller") },
      { hw: "hw:vision", name: "ic-vision", ip: "192.168.31.20", ports: 1, interface: b("Dispositivo PROFINET", "PROFINET device") },
      { hw: "hw:hmi", name: "ic-hmi", ip: "192.168.31.30", ports: 1, interface: b("Comunicaciones S7 para HMI", "S7 HMI communications") },
      switchNode("ic-switch"),
    ],
    links: [viaSwitch("cpu", 1, b("Control y HMI", "Control and HMI")), viaSwitch("vision", 2, b("PROFINET IO", "PROFINET IO")),
      viaSwitch("hmi", 3, b("Ethernet · conexión S7", "Ethernet · S7 connection"))],
    exchanges: [
      { from: "hw:cpu", to: "hw:vision", signals: ["DO_VisionTrigger"], role: b("Disparo PLC → cámara", "PLC-to-camera trigger") },
      { from: "hw:vision", to: "hw:cpu", signals: ["VisionReady", "InspectionDone", "InspectionValid", "VisionOK"],
        role: b("Estado y resultado de cámara", "Camera state and result") },
    ],
    logical: b("Trigger, Ready, Done, Valid y OK son tags simulados. Para visión por red, definir disparo/ACK, asociación de pieza y diagnóstico con GSDML. Sin offsets asignados.",
      "Trigger, Ready, Done, Valid and OK are simulated tags. For networked vision, define trigger/ACK, part association and diagnostics against GSDML. No offsets assigned."),
  },
};
