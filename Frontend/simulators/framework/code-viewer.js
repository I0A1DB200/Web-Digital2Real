const encoder = new TextEncoder();
const sclKeywords = new Set(("IF THEN ELSIF ELSE END_IF CASE OF END_CASE RETURN FOR TO DO END_FOR " +
  "ORGANIZATION_BLOCK END_ORGANIZATION_BLOCK FUNCTION_BLOCK END_FUNCTION_BLOCK FUNCTION END_FUNCTION " +
  "DATA_BLOCK END_DATA_BLOCK VAR VAR_INPUT VAR_OUTPUT VAR_IN_OUT VAR_TEMP END_VAR TYPE END_TYPE " +
  "STRUCT END_STRUCT BEGIN BOOL INT UINT DINT UDINT USINT REAL TIME TRUE FALSE").split(" "));
const sclTokens = new RegExp('(//.*$|"(?:[^"]|"")*"|\\b(?:' + [...sclKeywords].join("|") + ')\\b)', "gi");

export function download(name, content, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function mountCodeViewer(host, { sources, initial, language = "es" }) {
  const en = language === "en";
  const select = document.createElement("select");
  select.setAttribute("aria-label", en ? "PLC source" : "Fuente PLC");
  for (const source of Object.keys(sources)) {
    const option = new Option(source.split("/").at(-1), source);
    select.add(option);
  }
  select.value = initial ?? select.options[0]?.value;
  const search = document.createElement("input");
  search.type = "search";
  search.setAttribute("aria-label", en ? "Search within source" : "Buscar en la fuente");
  search.placeholder = en ? "Search" : "Buscar";
  const pre = document.createElement("pre");
  pre.className = "d2r-code";
  pre.tabIndex = 0;
  const code = document.createElement("code");
  pre.append(code);
  const status = document.createElement("output");
  status.setAttribute("aria-live", "polite");
  const text = () => sources[select.value] ?? "";
  const redraw = () => {
    const query = search.value.toLowerCase();
    const lines = text().split(/\r?\n/);
    let matches = 0;
    code.replaceChildren(...lines.map((line, index) => {
      const row = document.createElement("span");
      row.className = "d2r-code-line";
      row.dataset.line = index + 1;
      if (query && line.toLowerCase().includes(query)) {
        row.classList.add("d2r-code-match");
        matches++;
      }
      for (const part of line.split(sclTokens)) {
        const token = document.createElement("span");
        token.textContent = part;
        if (/^\/\//.test(part)) token.className = "d2r-code-comment";
        else if (part.startsWith('"') || sclKeywords.has(part.toUpperCase())) token.className = "d2r-code-token";
        row.append(token);
      }
      return row;
    }));
    status.textContent = query ? `${matches} ${en ? "matching lines" : "líneas coincidentes"}` : "";
  };
  const control = (label, action) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", action);
    return button;
  };
  select.addEventListener("change", redraw);
  search.addEventListener("input", redraw);
  const copy = control(en ? "Copy" : "Copiar", async () => {
    try {
      await navigator.clipboard.writeText(text());
      status.textContent = en ? "Copied" : "Copiado";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
  });
  const save = control(en ? "Download source" : "Descargar fuente", () => download(select.value.split("/").at(-1), text()));
  if (select.options.length > 1) host.append(select);
  host.append(search, copy, save, status, pre);
  redraw();
}

// Stored ZIP entries use canonical UTF-8 source and fixed deterministic headers.
export function sourceArchive(sources) {
  const records = [];
  const directory = [];
  let offset = 0;
  let directorySize = 0;
  const crc32 = bytes => {
    let crc = -1;
    for (const byte of bytes) {
      crc ^= byte;
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
    return (crc ^ -1) >>> 0;
  };
  const header = (size, signature) => {
    const view = new DataView(new ArrayBuffer(size));
    view.setUint32(0, signature, true);
    return view;
  };
  for (const [path, content] of Object.entries(sources).sort(([a], [b]) => a.localeCompare(b, "en"))) {
    if (!/^[\w.-]+(?:\/[\w.-]+)*$/.test(path) || path.split("/").some(part => part === ".." || part === ".")) {
      throw new Error(`Unsafe source path: ${path}`);
    }
    const name = encoder.encode(path);
    const bytes = content instanceof Uint8Array ? content : encoder.encode(content);
    const local = header(30, 0x04034b50);
    local.setUint16(4, 20, true);
    local.setUint16(12, 33, true);
    local.setUint32(14, crc32(bytes), true);
    local.setUint32(18, bytes.length, true);
    local.setUint32(22, bytes.length, true);
    local.setUint16(26, name.length, true);
    const central = header(46, 0x02014b50);
    central.setUint16(4, 20, true);
    new Uint8Array(central.buffer).set(new Uint8Array(local.buffer).slice(4, 30), 6);
    central.setUint32(42, offset, true);
    offset += 30 + name.length + bytes.length;
    directorySize += 46 + name.length;
    records.push(local, name, bytes);
    directory.push(central, name);
  }
  const end = header(22, 0x06054b50);
  end.setUint16(8, directory.length / 2, true);
  end.setUint16(10, directory.length / 2, true);
  end.setUint32(12, directorySize, true);
  end.setUint32(16, offset, true);
  return new Blob([...records, ...directory, end], { type: "application/zip" });
}
