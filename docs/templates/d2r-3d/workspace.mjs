import { mountEngineeringShell } from "../../../Frontend/simulators/framework/shell.js";

export function mountWorkspace(adapter, presentation, content = {}, diagnostic = { machine: adapter.manifest.id }) {
  return mountEngineeringShell(adapter, { presentation, content, diagnostic });
}
