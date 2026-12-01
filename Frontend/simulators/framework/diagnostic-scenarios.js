export const scenarios = [
  {
    "id": "IC-DIAG-01",
    "machine": "IC",
    "experience": "EXP-IC-DIAG-041",
    "revision": "DIAG-R01",
    "title": {
      "es": "Presencia ausente en inspección",
      "en": "Missing inspection presence"
    },
    "symptom": {
      "es": "La pieza está ante la cámara y TRAVEL_VISION no termina.",
      "en": "The part is at the camera and TRAVEL_VISION does not end."
    },
    "snapshot": {
      "state": "TRAVEL_VISION",
      "signal": "DI_InspectionPresent",
      "value": false
    },
    "refs": [
      "io:DI_InspectionPresent",
      "drawing:IC-E02",
      "3d:DI_InspectionPresent",
      "sw:FB_ICCell"
    ]
  },
  {
    "id": "IC-DIAG-02",
    "machine": "IC",
    "experience": "EXP-IC-DIAG-042",
    "revision": "DIAG-R01",
    "title": {
      "es": "Resultado de visión inválido",
      "en": "Invalid vision result"
    },
    "symptom": {
      "es": "INSPECT no autoriza la clasificación; el resultado recibido no supera la comprobación de validez.",
      "en": "INSPECT does not authorize sorting; the received result fails the validity check."
    },
    "snapshot": {
      "state": "INSPECT",
      "signal": "InspectionValid",
      "value": false
    },
    "refs": [
      "drawing:IC-N01",
      "sw:FB_ICCell",
      "sw:FC_InspectionDestination",
      "doc:06"
    ]
  },
  {
    "id": "IC-DIAG-03",
    "machine": "IC",
    "experience": "EXP-IC-DIAG-043",
    "revision": "DIAG-R01",
    "title": {
      "es": "Expulsor sin confirmación",
      "en": "Pusher confirmation missing"
    },
    "symptom": {
      "es": "DISCHARGE ordena la salida A, pero C02 no confirma extensión.",
      "en": "DISCHARGE requests exit A, but C02 does not confirm extension."
    },
    "snapshot": {
      "state": "DISCHARGE",
      "signal": "DI_PusherExtended",
      "value": false
    },
    "refs": [
      "drawing:IC-P01",
      "io:DI_PusherExtended",
      "3d:DI_PusherExtended",
      "sw:FB_ICCell"
    ]
  },
  {
    "id": "CB-DIAG-01",
    "machine": "CB",
    "experience": "EXP-CB-DIAG-044",
    "revision": "DIAG-R01",
    "title": {
      "es": "Agarre sin confirmación de vacío",
      "en": "Vacuum grip not confirmed"
    },
    "symptom": {
      "es": "Una caja está en PICK. El escenario mantiene bloqueada la transferencia al faltar confirmación de agarre.",
      "en": "A box is at PICK. The scenario holds the transfer because grip is not confirmed."
    },
    "snapshot": {
      "state": "WAIT_GRIP",
      "signal": "DI_VacuumOk",
      "value": false
    },
    "refs": [
      "drawing:CB-P01",
      "io:DI_VacuumOk",
      "3d:vacuum",
      "sw:FB_Gripper"
    ]
  },
  {
    "id": "CB-DIAG-02",
    "machine": "CB",
    "experience": "EXP-CB-DIAG-045",
    "revision": "DIAG-R01",
    "title": {
      "es": "Solicitud de movimiento sin aceptación",
      "en": "Motion request not accepted"
    },
    "symptom": {
      "es": "El PLC presenta una orden, pero el escenario no registra aceptación del mismo ID.",
      "en": "The PLC exposes a request, but the scenario records no acceptance for that ID."
    },
    "snapshot": {
      "state": "WAIT_MOTION",
      "signal": "DB_CommandId",
      "value": 42
    },
    "refs": [
      "drawing:CB-N01",
      "sw:FB_RobotControl",
      "3d:robot",
      "DB_CommandId"
    ]
  },
  {
    "id": "CB-DIAG-03",
    "machine": "CB",
    "experience": "EXP-CB-DIAG-046",
    "revision": "DIAG-R01",
    "title": {
      "es": "Secuencia detenida al liberar un resultado",
      "en": "Sequence held at result release"
    },
    "symptom": {
      "es": "El movimiento terminó, pero el escenario mantiene retenido el resultado y la siguiente transición no ocurre.",
      "en": "Motion completed, but the scenario holds the result and the next transition does not occur."
    },
    "snapshot": {
      "state": "WAIT_MOTION",
      "signal": "RobotPhase",
      "value": "DONE"
    },
    "refs": [
      "drawing:CB-N01",
      "sw:FB_RobotControl",
      "sw:FB_CellControl",
      "RobotPhase"
    ]
  }
];

export function findScenario(id) {
  return scenarios.find(item => item.id === id);
}

export function scenarioRoute(scenario) {
  return "#experience-lab/scenario/" + encodeURIComponent(scenario.id);
}

export function simulatorContext(scenario, language, ref) {
  const folder = scenario.machine === "IC" ? "d2r-inspection-cell" : "cobot";
  const query = new URLSearchParams({ scenario: scenario.id, lang: language });
  if (ref && scenario.refs.includes(ref)) query.set("ref", ref);
  return `simulators/${folder}/index.html?${query}`;
}
