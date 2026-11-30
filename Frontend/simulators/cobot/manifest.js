export default {
  id: "cobot-palletizing",
  version: "3.6.0",
  blueprint: "1.0",
  model: "trace-replay",
  languages: ["es", "en"],
  spaces: { simulation: "available", hardware: "partial", software: "partial", diagnostics: "partial", project: "partial" },
  levels: { explore: "partial", operate: "available", diagnose: "partial" },
  maturity: "M1",
  publication: { es: "Prototipo didáctico", en: "Educational prototype" },
  evidence: { es: "Traza nominal V1.9 incorporada y fuentes SCL de referencia.", en: "Embedded nominal V1.9 trace and reference SCL sources." },
  limitations: { es: "Posiciones 3D ilustrativas. Redes, esquemas y resultados físicos pendientes de evidencia.", en: "Illustrative 3D positions. Network, drawings and physical results await evidence." },
};
