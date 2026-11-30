const clean = source => source.replace(/\/\/[^\r\n]*/g, "");

export function sourceDeclaration(source) {
  const text = clean(source);
  const declaration = text.match(/^(ORGANIZATION_BLOCK|FUNCTION_BLOCK|FUNCTION|DATA_BLOCK|TYPE)\s+"([^"]+)"/m);
  if (!declaration) throw new Error("Missing PLC declaration");
  const [, kind, name] = declaration;
  const variables = [];
  for (const section of text.matchAll(/^\s*(VAR_INPUT|VAR_OUTPUT|VAR_IN_OUT|VAR_TEMP|VAR|STRUCT)\s*\n([\s\S]*?)^\s*END_(?:VAR|STRUCT)\b/gm)) {
    for (const member of section[2].matchAll(/^\s*([A-Za-z_]\w*)\s*:\s*([^;\n]+);/gm)) {
      const [, id, definition] = member;
      variables.push({ section: section[1], id, type: definition.split(":=")[0].trim() });
    }
  }
  const instanceType = kind === "DATA_BLOCK"
    ? text.match(/^"([^"]+)"\s*$/m)?.[1] : undefined;
  const dependencies = new Set([
    ...variables.flatMap(variable => [...variable.type.matchAll(/"([^"]+)"/g)].map(match => match[1])),
    ...[...text.matchAll(/"([^"]+)"\s*(?=\(|\.)/g)].map(match => match[1]),
    ...(instanceType ? [instanceType] : []),
  ]);
  dependencies.delete(name);
  return { kind, name, variables, dependencies: [...dependencies], instanceType };
}

export function inspectSources(sources) {
  return Object.entries(sources).map(([path, source]) => ({
    path, source, ...sourceDeclaration(source),
  }));
}

export function dependencyOrder(blocks) {
  const byName = new Map(blocks.map(block => [block.name, block]));
  const ordered = [];
  const visiting = new Set();
  const done = new Set();
  function visit(block) {
    if (done.has(block.name)) return;
    if (visiting.has(block.name)) throw new Error(`Circular PLC dependency: ${block.name}`);
    visiting.add(block.name);
    for (const name of block.dependencies) {
      const dependency = byName.get(name);
      if (!dependency) throw new Error(`Missing PLC dependency: ${name}`);
      visit(dependency);
    }
    visiting.delete(block.name);
    done.add(block.name);
    ordered.push(block.path);
  }
  for (const block of blocks) visit(block);
  return ordered;
}
