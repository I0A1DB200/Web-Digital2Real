import { makeEngineeringDossier } from "../../../Frontend/simulators/framework/engineering-dossier.js";

const b = (es, en) => ({ es, en });
const title = b("Proyecto de plantilla", "Template project");
const detail = b("Ejercicio sintético para validar el contrato documental.", "Synthetic exercise for validating the dossier contract.");
const group = { title, text: detail, refs: ["hw:fixture"] };

export function buildEngineeringDossier(hw, software) {
  const spec = {
    prefix: "FX", id: "template", title, power: [group, group], safety: [group, group],
    layout: [group, group], fluid: [group, group], fluidTitle: title,
    powerLinks: [[0, 1]], layoutLinks: [[0, 1]], fluidLinks: [[0, 1]],
    chapters: Array.from({ length: 10 }, () => detail),
    requirements: ["NOM", "IO", "COM", "SAFE", "DOC"].map(key => ({
      key, title, rationale: detail, acceptance: detail, targets: ["hw:fixture"], priority: "essential",
    })),
    webProcedure: detail, webExpected: detail, evidence: {},
  };
  return makeEngineeringDossier(spec, hw, software);
}
