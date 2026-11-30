import { bilingual as b } from "../framework/engineering.js";

export const diagnosticContext = {
  machine: "CB",
  sequence: {
    WAIT_BOX: b("Registro de espera de caja. La presencia física de la fotocélula carece de valor en V1.9.", "Recorded box wait. The physical photoeye has no value in V1.9."),
    WAIT_MOTION: b("Correlacionar eventos submit, accepted, done y clear_result por ID. No se asigna duración OB1.", "Correlate submit, accepted, done and clear_result by ID. No OB1 duration is assigned."),
    WAIT_GRIP: b("Esperar el estado de vacío registrado antes de transferir. La traza no aporta diagnóstico eléctrico del vacuostato.", "Wait for recorded vacuum before transfer. The trace contains no vacuum switch electrical diagnostics."),
    WAIT_RELEASE: b("Comprobar fin de orden, resultado y liberación registrada antes de contabilizar.", "Check completion, result and recorded release before counting."),
    COMMIT: b("La traza registra la consolidación de la caja y la transición siguiente.", "The trace records box commitment and the next transition."),
    COMPLETE: b("Fin de la reproducción histórica con seis cajas contabilizadas.", "End of historical playback with six boxes counted."),
  },
  sequenceRefs: ["sw:FB_CellControl", "sw:FB_RobotControl"],
  alarms: [
    { id: "SW-R01 / 1203", description: b("Pérdida de comunicación en FB_AlarmManager histórico.", "Communication lost in the historical FB_AlarmManager."), ref: "sw:FB_AlarmManager" },
    { id: "SW-R01 / 1402", description: b("Parada operativa sin confirmación; borrado condicionado a causa eliminada.", "Unconfirmed functional stop; reset requires cleared causes."), ref: "sw:FB_AlarmManager" },
  ],
  devices: [
    { title: b("CPU y módulos SM", "CPU and SM modules"), ref: "hw:cpu" },
    { title: b("Controlador UR10e", "UR10e controller"), ref: "hw:robot" },
    { title: b("Conjunto de vacío", "Vacuum assembly"), ref: "hw:vacuum" },
  ],
};
