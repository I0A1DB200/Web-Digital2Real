import { bilingual as b } from "../framework/engineering.js";

const note = (es, en, descriptionEs, descriptionEn) => ({
  title: b(es, en), description: b(descriptionEs, descriptionEn),
});

export default {
  id: "cobot-palletizing", controller: "FB_CellControl", boundary: "DB_CBProject",
  scope: b("Proyecto de referencia S7-1500/UR10e. Las 24 fuentes originales se conservan; el replay V1.9 no ejecuta este programa ni transmite señales.",
    "S7-1500/UR10e reference project. All 24 original sources are retained; V1.9 replay neither executes this program nor transmits signals."),
  bindings: {
    DI_BoxSensor: "Field.BoxSensor", DI_VacuumOk: "Field.VacuumOk", DI_DriveReady: "Field.DriveReady",
    DI_DriveFault: "Field.DriveFault", DI_PalletPresent: "Field.PalletPresent", DQ_ConveyorRun: "PlantOutput.MotorRunCmd",
    DQ_VacuumOn: "PlantOutput.VacuumOnCmd",
  },
  descriptions: {
    OB1: b("Conecta la interfaz declarada del FB histórico al DB de frontera.", "Connects the historical FB interface to the project DB boundary."),
    DB_CBProject: b("Frontera de campo, HMI, robot, parámetros y salidas.", "Field, HMI, robot, parameter and output boundary."),
    DB_CBCell: b("Instancia conservada por ciclo del controlador de célula.", "Scan-persistent instance of the cell controller."),
    FB_CellControl: b("Coordina alimentación, robot, vacío, modos, alarmas y paletizado.", "Coordinates feeding, robot, vacuum, modes, alarms and palletizing."),
    FB_RobotAdapterSim: b("Adaptador histórico para banco lógico. Fuera de la ruta de OB1.", "Historical logical test-bench adapter. Outside the OB1 path."),
    FB_RobotControl: b("Correlaciona órdenes, estados y resultados mediante ID.", "Correlates commands, states and results by ID."),
    FB_Palletizer: b("Gestiona los destinos y el conteo de paletizado.", "Manages palletizing destinations and count."),
    FB_AlarmManager: b("Consolida los fallos y condiciona el rearme operativo.", "Aggregates faults and gates operational reset."),
  },
  notes: [
    note("Handshake que muestra V1.9", "Handshake shown by V1.9",
      "El evento submit publica ID y destino, accepted correlaciona aceptación, el estado RUN puede ocupar varios scans y done precede a clear_result. Pueden aparecer fin, liberación y nueva orden en el mismo scan. command_id del scan puede referirse ya a la orden siguiente; usar el ID de cada evento. vacuum_ok se registra. DI_BoxSensor y los mandos de cinta y vacío no están disponibles. No se deducen bits faltantes de posiciones o tiempos.",
      "The submit event publishes ID and destination, accepted correlates acceptance, RUN may span several scans, and done precedes clear_result. Completion, clearing and a new submission can share a scan. The row command_id may already refer to the next command; use each event's ID. vacuum_ok is recorded. DI_BoxSensor and conveyor/vacuum commands are unavailable. No missing bits are inferred from positions or timing."),
    note("Contrato físico futuro", "Future physical contract",
      "El FB original separa ID de aceptación, terminación y error. Retener orden hasta aceptación del mismo ID; correlacionar resultado y solicitud, consumir una vez y confirmar liberación antes de reutilizarlo. El FB_RobotAdapterSim documenta rechazo de repetición en banco; no es el adaptador UR. En enlace real validar GSDML y mapa de registros, condición de arranque, tiempos, desconexión, reinicio y reconciliación de IDs. No se define telegrama ni byte/bit PROFINET.",
      "The original FB separates acceptance, completion and error IDs. Hold a command until matching acceptance; correlate result and request, consume once and confirm clearing before reuse. FB_RobotAdapterSim documents replay rejection for a bench; it is not the UR adapter. For a real link verify GSDML and register mapping, startup, timing, disconnect, restart and ID reconciliation. No PROFINET telegram or byte/bit assignment is defined."),
    note("Interfaz HMI y alarma", "HMI and alarm interface",
      "DB_CBProject conserva HmiCmd, CellStatus, RobotStatus, GripStatus, PalletStatus y AlarmStatus. Revisar precondiciones de arranque, selección de modo, parada operativa, nuevo palé, reconocimiento de recuperación y rearme en las fuentes originales. La espera de aceptación, su timeout, confirmación de parada y pérdida de vacío son condiciones de proceso, no de Safety. Play, paso y reset de la traza no son comandos al robot.",
      "DB_CBProject retains HmiCmd, CellStatus, RobotStatus, GripStatus, PalletStatus and AlarmStatus. Review start, mode, functional stop, new pallet, recovery acknowledgment and reset preconditions in the original sources. Acceptance wait/timeout, stop confirmation and vacuum loss are process conditions, not safety functions. Replay play, step and reset are not robot commands."),
    note("Importación, parámetros e inicialización", "Import, parameters and startup",
      "TIA Portal V18 es el objetivo didáctico inicial para revisar las fuentes; confirmar CPU y firmware HW-R01 y compatibilidad antes de importar. Importar UDT por dependencias, seguida de FC y FB, DB global e instancia, y OB1 al final. Convertir UDT/DB al formato externo de la versión TIA. Mantener CommissioningEnable a FALSE en banco, validar UDT_PalletConfig, tabla de posiciones y tiempos con el caso real. Los parámetros geométricos del visor no se cargan al PLC. Conectar el adaptador físico en un proyecto separado y ensayar identidad, pérdida de confirmación, orden repetida y reinicio; el paquete histórico permanece descargable por separado.",
      "TIA Portal V18 is the initial educational review target; confirm HW-R01 CPU and firmware compatibility before importing. Import UDTs in dependency order, then FC/FB, global and instance DB, and finally OB1. Convert UDT/DB to the chosen TIA external-source format. Keep CommissioningEnable FALSE in the bench, verify UDT_PalletConfig, position table and timing against the actual case. Viewer geometry parameters are not loaded into the PLC. Connect the physical adapter in a separate project and test ID matching, lost acknowledgments, repeated commands and restart. The historical package remains separately downloadable."),
  ],
};
