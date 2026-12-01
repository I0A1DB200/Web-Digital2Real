export function createSimulatorViewer(simulator, onClose, returnFocusTo = null, { documentRef = globalThis.document } = {}) {
  if (!simulator || typeof simulator !== "object") {
    throw new TypeError("Simulator viewer requires simulator data.");
  }

  if (typeof onClose !== "function") {
    throw new TypeError("Simulator viewer requires a close callback.");
  }

  if (!documentRef || typeof documentRef.createElement !== "function") {
    throw new TypeError("Simulator viewer requires a document.");
  }

  const dialog = documentRef.createElement("dialog");
  dialog.className = "simulator-viewer";
  dialog.setAttribute("aria-modal", "true");
  dialog.tabIndex = -1;

  const frame = documentRef.createElement("iframe");
  frame.className = "simulator-viewer__frame";
  frame.setAttribute("allowfullscreen", "");
  frame.loading = "eager";
  let locale;
  const parentWindow = documentRef.defaultView;
  function sendLocale() {
    if (locale && parentWindow) {
      frame.contentWindow?.postMessage({ type: "d2r-simulator-locale", locale }, parentWindow.location.origin);
    }
  }
  function handleFrameReady(event) {
    if (event.source !== frame.contentWindow || event.origin !== parentWindow.location.origin ||
        !["d2r-simulator-ready", "d2r-simulator-close"].includes(event.data?.type)) return;
    if (event.data.type === "d2r-simulator-close") onClose();
    else sendLocale();
  }
  parentWindow?.addEventListener("message", handleFrameReady);
  frame.addEventListener("load", sendLocale);

  dialog.append(frame);

  function handleCancel(event) {
    event.preventDefault();
    onClose();
  }

  dialog.addEventListener("cancel", handleCancel);

  function update(nextSimulator) {
    if (!nextSimulator || typeof nextSimulator !== "object") {
      throw new TypeError("Simulator viewer update requires simulator data.");
    }

    dialog.setAttribute("aria-label", nextSimulator.title);
    frame.title = nextSimulator.frameTitle;
    locale = nextSimulator.locale === "en" ? "en" : "es";
    const nextUrl = requireLocalPath(nextSimulator.htmlUrl);
    if (frame.getAttribute("src") !== nextUrl) frame.setAttribute("src", nextUrl);
    else sendLocale();
  }

  function activate() {
    if (dialog.parentNode !== documentRef.body) documentRef.body.appendChild(dialog);
    if (!dialog.open) dialog.showModal();
  }

  function destroy() {
    dialog.removeEventListener("cancel", handleCancel);
    frame.removeEventListener("load", sendLocale);
    parentWindow?.removeEventListener("message", handleFrameReady);
    if (dialog.open) dialog.close();
    dialog.remove();
    returnFocusTo?.focus?.({ preventScroll: true });
  }

  update(simulator);
  return { element: dialog, activate, destroy, update };
}

function requireLocalPath(value) {
  if (typeof value !== "string" || !value || value.startsWith("/") || value.includes(":") || value.split("/").includes("..")) {
    throw new TypeError("Simulator HTML must use a local relative path.");
  }
  return value;
}
