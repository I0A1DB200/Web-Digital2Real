// Match only the published theory plates with authored mobile companions.
const variants = new Map([
  ["ENV-001", /^media\/fundamentals-(?:0[1-9]|1[0-2])\.png$/u],
  ["ENV-002", /^media\/instrumentation-(?:0[1-9]|1[01])\.png$/u],
  ["ENV-003", /^media\/networks-(?:0[1-9]|1[01])\.png$/u],
  ["ENV-004", /^media\/electrical-(?:0[1-9]|1[01])\.png$/u]
]);

export function mobileTheoryImage(environmentId, source) {
  if (typeof source !== "string" || !variants.get(environmentId)?.test(source)) return null;
  return source.replace(/\.png$/u, "-mobile.webp");
}
