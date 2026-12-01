import { bilingual as b } from "../framework/engineering.js";

const note = (es, en, descriptionEs, descriptionEn) => ({
  title: b(es, en), description: b(descriptionEs, descriptionEn),
});

export default {
  id: "inspection-cell", controller: "FB_ICCell", boundary: "DB_ICProject",
  scope: b("SCL de referencia para S7-1200 y HW-R01. El simulador ejecuta JavaScript y conserva el lote fijo. El SCL no está compilado en TIA.",
    "Reference SCL for S7-1200 and HW-R01. The simulator executes JavaScript and retains its fixed batch. SCL has not been compiled in TIA."),
  bindings: Object.fromEntries([
    ...("DI_MagazinePart DI_InspectionPresent DI_RejectPosition DI_PusherRetracted DI_PusherExtended DI_ExitA DI_ExitB DI_DriveReady DI_DriveFault DI_FeederHome DI_AirPressureOK".split(" ")).map(id => [id, "Field." + id]),
    ...["DO_ConveyorRun", "DO_FeederValve", "DO_PusherValve"].map(id => [id, "Plant." + id]),
  ]),
  runtimeBindings: { DO_VisionTrigger: "Camera.Trigger", VisionReady: "Vision.Ready", InspectionDone: "Vision.Done",
    InspectionValid: "Vision.Valid", VisionOK: "Vision.OK" },
  descriptions: {
    OB1: b("Lee y actualiza la frontera DB en cada ciclo.", "Reads and updates the DB boundary each scan."),
    FB_ICCell: b("Orquesta siete pasos, visión, mandos HMI, contadores y alarmas.", "Coordinates seven steps, vision, HMI commands, counters and alarms."),
    FC_ICParametersOK: b("Inhibe arranque si faltan límites temporales y tamaño de lote.", "Inhibits start when timing limits or batch size are missing."),
    FC_InspectionDestination: b("Retorna A o B únicamente con inspección completa y válida.", "Returns A or B only for a complete, valid inspection."),
    DB_ICProject: b("Frontera simbólica de proceso, panel y visión.", "Symbolic process, panel and vision boundary."),
    DB_ICCell: b("Datos de instancia de FB_ICCell.", "FB_ICCell instance data."),
  },
  notes: [
    note("Secuencia y confirmaciones", "Sequence and confirmation",
      "10 FEED: salida y retorno de origen. 20 TRAVEL_VISION: presencia en cámara. 30 INSPECT: resultado completo y válido. 40 TRAVEL_SORT: presencia en expulsor. 50 SORT_STOP: permanencia de posición durante el mínimo configurado. 60 DISCHARGE: C02 extendido y salida A, o cinta hasta B. 70 PUSH_RETRACT: origen y salidas libres, un solo conteo. El JavaScript usa tiempos 0,8 / 2,2 / 1,5 / 1,9 / 0,5 / 2,2 / 1,1 s y señales simuladas; estos tiempos no calibran una planta.",
      "10 FEED: leave and return home. 20 TRAVEL_VISION: camera presence. 30 INSPECT: complete valid result. 40 TRAVEL_SORT: pusher position. 50 SORT_STOP: position held for the configured dwell. 60 DISCHARGE: C02 extended and exit A, or conveyor to B. 70 PUSH_RETRACT: home and clear exits, exactly one count. JavaScript uses 0.8 / 2.2 / 1.5 / 1.9 / 0.5 / 2.2 / 1.1 s and simulated signals; these are not plant timings."),
    note("PLC–visión", "PLC–vision",
      "Contrato lógico propuesto. Con Ready, sin Busy ni Done, emitir Trigger una vez. Tras Done, clasificar con Valid y OK. Ack se mantiene hasta que Done baja. Busy, Fault y Ack amplían el modelo; los límites de fase gobiernan el timeout. El pulso de un ciclo es una abstracción: en TIA se debe confirmar transporte, tiempos, correlación y GSDML de la variante Cognex sin inventar offsets.",
      "Proposed logical contract. With Ready, no Busy or Done, issue Trigger once. After Done, classify using Valid and OK. Hold Ack until Done falls. Busy, Fault and Ack are additions; the phase limit governs timeout. The one-scan pulse is abstract: verify transport, timing, correlation and GSDML for the Cognex variant in TIA before assigning offsets."),
    note("HMI y alarmas", "HMI and alarms",
      "START y RESET HMI por flanco. AUTO/PIEZA se captura al arrancar. FIN DE PIEZA queda retenido hasta contabilizar la pieza. RESET HMI detenido reinicia contadores; en fallo reconoce y recupera solo con permiso, origen, salidas libres y transacción de visión despejada. Alarmas de proceso con inhibición: 10 permiso perdido, 30 fallo de visión, 31 resultado inválido, 100 + fase por timeout, 150 posición perdida. Mostrar Ready, fase, ruta, contador OK/NOK y estado de alarma. PAUSE y RESET SIM son del navegador. ProcessPermit no es una función Safety.",
      "START and HMI RESET are edge commands. AUTO/SINGLE is latched at start. FINISH PART is held until counting the current part. Idle HMI RESET clears counts; on fault it acknowledges and clears only with permit, home, clear exits and a clear vision transaction. Inhibiting process alarms: 10 permit lost, 30 vision fault, 31 invalid result, 100 + phase timeout, 150 position lost. Show Ready, step, route, OK/NOK counters and alarm state. PAUSE and RESET SIM are browser-only. ProcessPermit is not a safety function."),
    note("Importación y puesta en marcha", "Import and commissioning",
      "TIA Portal V18 es el objetivo didáctico inicial para revisar las fuentes; confirmar compatibilidad de la CPU y firmware HW-R01 antes de importar. En un proyecto nuevo importar primero los UDT, después FC y FB, después DB global y de instancia, y finalmente OB1; convertir UDT y DB a fuente externa aceptada por la versión elegida. Introducir parámetros comprobados, tamaño de lote didáctico 7 y revisar coherencia de interfaz. CSV es una guía de revisión y no un importador TIA. Vincular E/S y visión solo en un proyecto separado tras validar la asignación y el comportamiento seguro. Ensayar rutas, sensor atascado, timeout, rechazo de datos antiguos y pérdida de permiso con salidas sin conectar.",
      "TIA Portal V18 is the initial educational review target; confirm HW-R01 CPU and firmware compatibility before importing. In a new project import UDTs first, then FC/FB, global and instance DBs, then OB1; convert UDT/DB to the external source format accepted by the chosen version. Enter verified parameters and the educational batch size of seven, and review interface consistency. CSV is a review aid, not a TIA import format. Wire I/O and vision only in a separate project after confirming allocation and safe behavior. Test routes, stuck sensors, timeouts, stale results and permit loss with outputs disconnected."),
  ],
};
