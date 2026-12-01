import historical from "./sources.js";
import { sourceDeclaration } from "../framework/plc-source.js";

// Keep the cyclic connection aligned with the actual historical FB interface.
const declaration = sourceDeclaration(historical["blocks/FB_CellControl.scl"]);
const inputs = declaration.variables.filter(variable => variable.section === "VAR_INPUT");
const outputs = declaration.variables.filter(variable => variable.section === "VAR_OUTPUT");
const dbFields = [...inputs, ...outputs].map(({ id, type }) => `      ${id} : ${type};`).join("\n");
const linkField = id => `"DB_CBProject".${id}`;
const mappings = [
  ...inputs.map(({ id }) => `        ${id} := ${id === "Field" ? "#GatedField" : id === "AdapterEnabled" ? linkField(id) + ' AND ' + linkField("CommissioningEnable") : linkField(id)}`),
  ...outputs.map(({ id }) => `        ${id} => ${linkField(id)}`),
].join(",\n");

export default {
  ...historical,
  "db/DB_CBProject.db": `DATA_BLOCK "DB_CBProject"
VERSION : 0.1
   STRUCT
      CommissioningEnable : Bool := FALSE;
${dbFields}
   END_STRUCT;
BEGIN
END_DATA_BLOCK
`,
  "db/DB_CBCell.db": `DATA_BLOCK "DB_CBCell"
VERSION : 0.1
"FB_CellControl"
BEGIN
END_DATA_BLOCK
`,
  "ob/OB1.scl": `ORGANIZATION_BLOCK "OB1"
VERSION : 0.1
VAR_TEMP
    GatedField : "UDT_CellInputs";
END_VAR
BEGIN
    #GatedField := "DB_CBProject".Field;
    #GatedField.MachineProcessPermit := #GatedField.MachineProcessPermit AND "DB_CBProject".CommissioningEnable;
    // Reference DB boundary. No absolute I/O or UR fieldbus connection.
    "DB_CBCell"(
${mappings}
    );
END_ORGANIZATION_BLOCK
`,
};
