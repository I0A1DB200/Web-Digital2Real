export const hardwareCategories = {
  control: { es: "Sistemas de control", en: "Control systems" },
  sensors: { es: "Sensores e instrumentación", en: "Sensors and instrumentation" },
  actuators: { es: "Actuadores y accionamientos", en: "Actuators and drives" },
  networks: { es: "Comunicaciones industriales", en: "Industrial communications" },
  electrical: { es: "Sistemas eléctricos", en: "Electrical systems" },
  safety: { es: "Sistemas de seguridad", en: "Safety systems" },
  robotics: { es: "Robótica", en: "Robotics" },
  hmi: { es: "HMI y SCADA", en: "HMI and SCADA" },
  mechanical: { es: "Sistemas mecánicos y neumáticos", en: "Mechanical and pneumatic systems" },
};

export function hardwareEntries(components, documentation = []) {
  const sections = Object.entries(hardwareCategories).flatMap(([key, title]) => {
    const members = components.filter(component => component.category === key);
    return members.length ? [{ title, items: members }] : [];
  });
  return [...sections, ...documentation];
}
