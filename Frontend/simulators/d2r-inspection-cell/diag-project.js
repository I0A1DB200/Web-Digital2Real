import { bilingual as b } from "../framework/engineering.js";

export const diagnosticContext = {
  machine: "IC",
  sequence: {
    FEED: b("Liberar pieza. Avance nominal temporizado; SW-R01 observa salida y retorno de origen.", "Release part. Nominal progression is timed; SW-R01 observes leave and return to home."),
    TRAVEL_VISION: b("Transportar hasta cámara. SW-R01 espera presencia confirmada.", "Travel to camera. SW-R01 waits for presence confirmation."),
    INSPECT: b("Cinta parada. El modelo asigna el resultado del lote; SW-R01 exige resultado válido.", "Conveyor stopped. The model assigns the batch outcome; SW-R01 requires a valid result."),
    TRAVEL_SORT: b("Transportar hasta clasificación. Ver DI_RejectPosition en Watch.", "Travel to sorting. See DI_RejectPosition in Watch."),
    SORT_STOP: b("Detención para clasificación; SW-R01 confirma permanencia.", "Stop for sorting; SW-R01 checks sustained position."),
    DISCHARGE: b("Ruta A: C02; ruta B: cinta. SW-R01 usa confirmaciones de campo.", "Exit A: C02; exit B: conveyor. SW-R01 uses field confirmations."),
    PUSH_RETRACT: b("Retracción y cierre de pieza. FIN DE PIEZA detiene tras completar el ciclo.", "Retract and finish part. FINISH PART stops after the cycle completes."),
  },
  sequenceRefs: ["sw:FB_ICCell"],
  alarms: [
    { id: "SW-R01 / 30", description: b("Fallo de visión de referencia, distinto de resultado inválido.", "Reference vision failure, distinct from an invalid result."), ref: "sw:FB_ICCell" },
    { id: "SW-R01 / 31", description: b("Resultado inválido; clasificación inhibida.", "Invalid result; sorting inhibited."), ref: "sw:FB_ICCell" },
  ],
  devices: [
    { title: b("CPU y asignación local", "CPU and local allocation"), ref: "hw:cpu" },
    { title: b("Captador de inspección", "Inspection photoeye"), ref: "hw:sensor-inspection" },
    { title: b("Visión propuesta", "Proposed vision system"), ref: "hw:vision" },
  ],
};
