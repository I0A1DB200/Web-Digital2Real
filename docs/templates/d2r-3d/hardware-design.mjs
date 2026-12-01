import { bilingual as b } from "../../../Frontend/simulators/framework/engineering.js";
import { designRevision, fieldIO, part } from "../../../Frontend/simulators/framework/hardware-design.js";

// Synthetic fixture only. These are contract-test allocations and not a product.
export const hardwareDesign = {
  revision: designRevision,
  rack: b("Bastidor de prueba", "Fixture rack"),
  limitations: b("Muestra sintética sin equipo real.", "Synthetic fixture without a real device."),
  notes: [],
  drawings: [],
  parts: [
    part("fixture", "control", b("Equipo de prueba", "Fixture device"),
      b("Ejercitar el validador.", "Exercise the validator."), "conceptual", {
        reason: b("Comprobar el contrato.", "Check the contract."),
        limits: b("Sin asignación real.", "No real assignment."),
      }),
  ],
  modules: [{ slot: 1, hw: "hw:fixture" }],
  banks: [{ id: "bank:fixture", hw: "hw:fixture", direction: "DI", byte: 0, capacity: 2, level: "24 V DC" }],
  io: [fieldIO("fixture", "DI_Fixture", b("Canal de prueba", "Fixture channel"), "bank:fixture", 0, "fixture", "design")],
  network: {
    status: "proposed", subnet: "192.168.33.0/24", nodes: [], links: [],
    logical: b("Sin red instalada.", "No installed network."),
  },
};
