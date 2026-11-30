export default {
  id: "cobot-palletizing",
  version: "3.6.0",
  blueprint: "1.0",
  hardwareRevision: "HW-R01",
  model: "trace-replay",
  languages: ["es", "en"],
  spaces: { simulation: "available", hardware: "partial", software: "partial", diagnostics: "partial", project: "partial" },
  levels: { explore: "partial", operate: "available", diagnose: "partial" },
  maturity: "M1",
  publication: { es: "Prototipo didáctico", en: "Educational prototype" },
  evidence: { es: "Traza nominal V1.9 incorporada y fuentes SCL de referencia.", en: "Embedded nominal V1.9 trace and reference SCL sources." },
  limitations: { es: "Posiciones 3D ilustrativas. Red y esquemas HW-R01 propuestos; verificación física pendiente.", en: "Illustrative 3D positions. Proposed HW-R01 network and drawings; physical verification pending." },
};
