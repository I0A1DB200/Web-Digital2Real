import { withDiagnosticCases } from "../../../Frontend/simulators/framework/diagnostics.js";

export const diagnostics = { machine: "EXAMPLE", sequence: {}, alarms: [], devices: [] };

// Supply reviewed scenario presentations explicitly. The Experience Engine
// owns authoring, protected rules and assessment.
export const diagnosticProject = (project, scenarios = []) => withDiagnosticCases(project, diagnostics.machine, scenarios);
