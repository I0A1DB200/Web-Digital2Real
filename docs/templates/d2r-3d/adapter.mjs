import { createMachineAdapter } from "../../../Frontend/simulators/framework/contract.js";

export const manifest = {
  id: "example-machine",
  version: "0.1.0",
  blueprint: "1.0",
  model: "state-machine",
  languages: ["es", "en"],
  maturity: "M0",
  spaces: {
    simulation: "pending", hardware: "pending", software: "pending",
    diagnostics: "pending", project: "pending",
  },
  levels: { explore: "pending", operate: "pending", diagnose: "pending" },
  limitations: { es: "Ejemplo estructural sin modelo.", en: "Structural example without a model." },
  evidence: { es: "Prueba de contrato.", en: "Contract test." },
  publication: { es: "No publicado.", en: "Unpublished." },
};

export const scaffold = projectManifest => createMachineAdapter(projectManifest, {
  signals: [],
  read: () => ({ time: null, sequence: null, values: {} }),
});

export const adapter = scaffold(manifest);
