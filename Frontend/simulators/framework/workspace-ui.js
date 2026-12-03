const paths = {
  home: "M3 11l9-8 9 8 M6 10v10h12V10 M10 20v-6h4v6",
  technical: "M4 5h16v14H4z M4 10h16 M10 5v14",
  back: "M20 12H4 M10 6l-6 6 6 6",
  simulation: "M5 3l15 9-15 9z",
  hardware: "M3 4h18v12H3z M9 20h6 M12 16v4",
  software: "M8 5l-6 7 6 7 M16 5l6 7-6 7 M14 4l-4 16",
  diagnostics: "M2 12h5l3-7 4 14 3-7h5",
  project: "M5 2h9l5 5v15H5z M14 2v6h5 M8 13h8 M8 17h8",
};

export function workspaceIcon(name) {
  const ns = "http://www.w3.org/2000/svg";
  const icon = document.createElementNS(ns, "svg");
  for (const [key, value] of Object.entries({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
    "stroke-width": "1.5", "stroke-linejoin": "round", "stroke-linecap": "round", "aria-hidden": "true" })) icon.setAttribute(key, value);
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", paths[name]);
  icon.append(path);
  return icon;
}

export function technicalTabs(host, entries, initial = 0) {
  const bar = document.createElement("div");
  const content = document.createElement("div");
  bar.className = "d2r-tabbar";
  function select(index) {
    for (const [i, control] of [...bar.children].entries()) control.setAttribute("aria-pressed", String(i === index));
    content.replaceChildren();
    entries[index][1](content);
  }
  for (const [index, [label]] of entries.entries()) {
    const control = document.createElement("button");
    control.type = "button";
    control.textContent = label;
    control.onclick = () => select(index);
    bar.append(control);
  }
  host.append(bar, content);
  if (entries.length) select(initial);
}
