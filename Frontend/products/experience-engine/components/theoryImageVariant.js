// Match only the twelve validated ENV-001 plates with a lossless companion.
export function mobileTheoryImage(environmentId, source) {
  if (environmentId !== "ENV-001" || typeof source !== "string") return null;
  if (!/^media\/fundamentals-(?:0[1-9]|1[0-2])\.png$/u.test(source)) return null;
  return source.replace(/\.png$/u, "-mobile.webp");
}
