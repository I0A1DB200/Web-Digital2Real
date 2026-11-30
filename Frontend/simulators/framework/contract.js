export const blueprintVersion = "1.0";
export const spaces = ["simulation", "hardware", "software", "diagnostics", "project"];
export const levels = ["explore", "operate", "diagnose"];
const availability = ["available", "partial", "pending", "not-applicable", "unsupported"];

export function validateManifest(manifest) {
  const errors = [];
  if (!/^[a-z][a-z0-9-]+$/.test(manifest.id ?? "")) errors.push("Invalid machine ID");
  if (!/^\d+\.\d+\.\d+$/.test(manifest.version ?? "")) errors.push("Invalid machine version");
  if (manifest.blueprint !== blueprintVersion) errors.push("Incompatible Blueprint version");
  if (!["state-machine", "trace-replay"].includes(manifest.model)) errors.push("Invalid simulation model");
  for (const [keys, entries] of [[spaces, manifest.spaces], [levels, manifest.levels]]) {
    if (Object.keys(entries ?? {}).length !== keys.length || keys.some(key => !availability.includes(entries?.[key]))) {
      errors.push("Invalid capability inventory");
    }
  }
  if (!["M0", "M1", "M2", "M3"].includes(manifest.maturity)) errors.push("Invalid maturity");
  if (manifest.maturity === "M3" && spaces.some(key => !["available", "not-applicable"].includes(manifest.spaces?.[key]))) {
    errors.push("Release has incomplete engineering spaces");
  }
  if (manifest.languages?.join(",") !== "es,en") errors.push("Expected ES and EN");
  for (const key of ["limitations", "evidence", "publication"]) {
    if (!manifest[key]?.es || !manifest[key]?.en) errors.push(`Missing localized ${key}`);
  }
  return errors;
}

export function createMachineAdapter(manifest, machine) {
  const errors = validateManifest(manifest);
  const definitions = new Map();
  for (const signal of machine.signals ?? []) {
    if (!signal.id || !signal.type || !["simulated", "recorded", "derived", "unknown"].includes(signal.origin) || definitions.has(signal.id)) {
      errors.push(`Invalid or duplicate signal ${signal.id}`);
    }
    definitions.set(signal.id, signal);
  }
  if (typeof machine.read !== "function") errors.push("Missing snapshot reader");
  if (errors.length) throw new Error(errors.join("\n"));
  const references = createReferences(machine.references ?? [], [...definitions.keys(), ...(machine.entities ?? [])]);

  return {
    manifest,
    references,
    signalIds: [...definitions.keys()],
    signalDefinitions: [...definitions.values()],
    entityIds: [...(machine.entities ?? [])],
    commands: machine.commands ?? {},
    read() {
      const { values, ...state } = machine.read();
      return {
        ...state,
        signals: [...definitions.values()].map(signal => {
          const value = signal.origin === "unknown" ? null : values[signal.id] ?? null;
          const known = value !== null && (typeof value !== "number" || Number.isFinite(value));
          return { ...signal, value: known ? value : null, quality: known ? "available" : "unknown" };
        }),
      };
    },
  };
}

export function createReferences(edges, entities) {
  const index = new Map(entities.map(id => [id, new Set()]));
  if (index.size !== entities.length) throw new Error("Duplicate entity ID");
  for (const [from, to] of edges) {
    if (!index.has(from) || !index.has(to) || from === to) throw new Error(`Invalid reference ${from} → ${to}`);
    if (index.get(from).has(to)) throw new Error(`Duplicate reference ${from} → ${to}`);
    index.get(from).add(to);
    index.get(to).add(from);
  }
  return id => [...(index.get(id) ?? [])];
}

export function createTrace(limit = 240) {
  const samples = [];
  let previousKey;
  return {
    record(snapshot) {
      const key = JSON.stringify([snapshot.time, snapshot.sequence, snapshot.event, snapshot.signals.map(signal => signal.value)]);
      if (key === previousKey) return;
      previousKey = key;
      samples.push(snapshot);
      if (samples.length > limit) samples.shift();
    },
    recent() {
      return [...samples];
    },
  };
}
