import { bilingual as b } from "./engineering.js";
import { official, part } from "./hardware-design.js";

export function cabinetParts() {
  return [
    part("switch", "networks", b("Switch industrial", "Industrial Ethernet switch"),
      b("Concentrar la red de célula.", "Connect the cell network."), "specified", {
        manufacturer: "Siemens", family: "SCALANCE XB-000", model: "XB005", order: "6GK5005-0BA00-1AB2",
        power: "24 V AC/DC", interfaces: "5 × RJ45, 10/100 Mbit/s",
        source: official("XB005 · SiePortal", "https://sieportal.siemens.com/en-us/products-services/detail/6GK5005-0BA00-1AB2", "6GK5005-0BA00-1AB2"),
        reason: b("Estrella local con puertos libres.", "Local star with spare ports."),
        limits: b("Red didáctica aislada. Sin puesta en servicio ni garantía de determinismo.", "Isolated educational network. No commissioning or determinism claim."),
      }),
    part("supply", "electrical", b("Fuente de control", "Control power supply"),
      b("Alimentar el circuito de control de 24 V DC.", "Supply the 24 V DC control circuit."), "proposed", {
        manufacturer: "Siemens", family: "SITOP PSU100L", model: "24 V / 5 A", order: "6EP1333-1LB00",
        power: "120/230 V AC → 24 V DC / 5 A",
        source: official("PSU100L · SiePortal", "https://sieportal.siemens.com/en-in/products-services/detail/6EP1333-1LB00", "6EP1333-1LB00"),
        reason: b("Candidata segregada de las cargas de potencia.", "Candidate supply separate from motive loads."),
        limits: b("5 A nominales del catálogo. Faltan simultaneidad, picos, ambiente y caída de tensión.", "5 A catalog rating. Concurrency, peaks, environment and voltage drop are unverified."),
      }),
    part("cabinet", "electrical", b("Armario y protecciones", "Cabinet and protection"),
      b("Separar potencia, control y comunicaciones.", "Separate power, control and communications."), "conceptual", {
        reason: b("Distribución de control y potencia por ramas diferenciadas, con PE y protecciones a dimensionar.", "Separate control and power branches, with PE and protection to be sized."),
        limits: b("Tensión de acometida, cortocircuito, sección, IP, EMC y disipación pendientes.", "Mains supply, short circuit, conductor sizing, enclosure rating, EMC and thermal data are pending."),
      }),
  ];
}

export const switchNode = name => ({ hw: "hw:switch", name, ip: null, ports: 5,
  interface: b("Ethernet RJ45 · sin IP de gestión", "RJ45 Ethernet · no management IP") });

export const viaSwitch = (device, port, role) => ({
  a: "hw:" + device, aPort: 1, z: "hw:switch", zPort: port, role,
});
