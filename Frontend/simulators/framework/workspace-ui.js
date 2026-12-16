const paths = {
  start: "M5 4l14 8-14 8z",
  stop: "M6 6h12v12H6z",
  reset: "M4 10a8 8 0 1 1 1 7 M4 4v6h6",
  auto: "M4 7h12l-3-3 M20 17H8l3 3 M16 7l-3 3 M8 17l3-3",
  pause: "M9 5v14 M15 5v14",
  feed: "M3 9h18v6H3z M6 18h12 M7 12h.01 M12 12h.01 M17 12h.01",
  process: "M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8",
  outfeed: "M4 12h13 M12 7l5 5-5 5 M20 5v14",
  equipment: "M5 4h14v16H5z M9 7v10 M12 7v10 M15 7v10",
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
