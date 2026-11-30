export default {
  id: "inspection-cell",
  version: "1.0.0",
  blueprint: "1.0",
  hardwareRevision: "HW-R01",
  model: "state-machine",
  languages: ["es", "en"],
  spaces: { simulation: "available", hardware: "partial", software: "partial", diagnostics: "partial", project: "partial" },
  levels: { explore: "partial", operate: "available", diagnose: "partial" },
  maturity: "M1",
  publication: { es: "Prototipo didáctico", en: "Educational prototype" },
  evidence: { es: "Modelo nominal y expediente conceptual.", en: "Nominal state model and conceptual dossier." },
  limitations: { es: "Visión y permiso Safety simulados. Sin proyecto TIA ni FAT/SAT físicos verificados.", en: "Simulated vision and safety permissive. No verified TIA project or physical FAT/SAT." },
};
