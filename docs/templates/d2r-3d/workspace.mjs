import { mountEngineeringShell } from "../../../Frontend/simulators/framework/shell.js";

export function mountWorkspace(adapter, presentation, content = {}) {
  return mountEngineeringShell(adapter, { presentation, content });
}
