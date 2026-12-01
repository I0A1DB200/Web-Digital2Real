import { makeSoftwareProject } from "../../../Frontend/simulators/framework/software.js";

// Synthetic contract fixture. Bindings remain local to an uncommissioned design.
const sources = {
  "blocks/FB_Fixture.scl": `FUNCTION_BLOCK "FB_Fixture"
VAR_INPUT
    Present : Bool;
END_VAR
BEGIN
END_FUNCTION_BLOCK
`,
  "db/DB_FixtureProject.db": `DATA_BLOCK "DB_FixtureProject"
STRUCT
    Present : Bool;
END_STRUCT;
BEGIN
END_DATA_BLOCK
`,
  "db/DB_FixtureCell.db": `DATA_BLOCK "DB_FixtureCell"
"FB_Fixture"
BEGIN
END_DATA_BLOCK
`,
  "ob/OB1.scl": `ORGANIZATION_BLOCK "OB1"
BEGIN
    "DB_FixtureCell"(Present := "DB_FixtureProject".Present);
END_ORGANIZATION_BLOCK
`,
};
const spec = {
  id: "template-fixture", controller: "FB_Fixture", boundary: "DB_FixtureProject",
  descriptions: {}, bindings: { DI_Fixture: "Present" }, notes: [],
  scope: { es: "Ejemplo sintético sin asignación física.", en: "Synthetic example without field assignment." },
};
export const buildSoftwareProject = design => makeSoftwareProject({
  design, sources, historical: {}, spec, signals: [],
});
