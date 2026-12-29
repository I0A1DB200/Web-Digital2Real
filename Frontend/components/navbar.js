const NAVIGATION_ICONS = {
  "engineering-notes": new URL("../assets/navigation/engineering-notebook-light.svg", import.meta.url).href,
  "experience-lab": new URL("../assets/navigation/experience-lab-light.svg", import.meta.url).href,
  "about": new URL("../assets/navigation/about-d2r-light.svg", import.meta.url).href
};

export function updateNavigationLabel(button, label) {
  button.setAttribute("aria-label", label);
  button.setAttribute("title", label);
  if (!button.dataset.icon) button.textContent = label;
}

export function createNavbar(site, currentView, onNavigate, {
  documentRef = globalThis.document,
  languageControl = null
} = {}) {
  if (!site || !Array.isArray(site.navigation)) {
    throw new TypeError("Navbar requires site navigation data.");
  }

  if (typeof onNavigate !== "function") {
    throw new TypeError("Navbar requires a navigation callback.");
  }

  if (!documentRef || typeof documentRef.createElement !== "function") {
    throw new TypeError("Navbar requires a document.");
  }

  const header = documentRef.createElement("header");
  header.className = "topbar";

  const inner = documentRef.createElement("div");
  inner.className = "topbar__inner";

  const brand = documentRef.createElement("button");
  brand.type = "button";
  brand.className = "brand brand--editorial";
  brand.dataset.view = site.navigation[0]?.view ?? "engineering-notes";
  const picture = documentRef.createElement("picture");
  picture.className = "brand__picture";
  const compactLogo = documentRef.createElement("source");
  compactLogo.media = "(max-width: 1080px)";
  compactLogo.srcset = new URL("../assets/brand/d2r-notebook-mark-light.svg", import.meta.url).href;
  const logo = documentRef.createElement("img");
  logo.className = "brand__image";
  logo.src = new URL("../assets/brand/d2r-notebook-logo-light.svg", import.meta.url).href;
  logo.alt = "Digital2Real";
  logo.width = 384;
  logo.height = 379;
  picture.append(compactLogo, logo);
  brand.appendChild(picture);

  const navigation = documentRef.createElement("nav");
  navigation.className = "topbar__nav floating-navigation";
  navigation.id = "main-navigation";
  navigation.setAttribute("aria-label", "Main navigation");

  site.navigation.forEach(item => {
    if (!item || typeof item.view !== "string" || typeof item.label !== "string") {
      return;
    }

    const button = documentRef.createElement("button");
    button.type = "button";
    button.className = "topbar__link";
    button.dataset.view = item.view;
    const iconSource = NAVIGATION_ICONS[item.view];
    if (iconSource) {
      button.classList.add("topbar__link--icon");
      button.dataset.icon = "true";
      const icon = documentRef.createElement("img");
      icon.className = "topbar__icon";
      icon.src = iconSource;
      icon.alt = "";
      icon.setAttribute("aria-hidden", "true");
      button.appendChild(icon);
    }
    updateNavigationLabel(button, item.label);
    navigation.appendChild(button);
  });

  navigation.style.setProperty("--nav-item-count", String(navigation.children.length));
  inner.appendChild(navigation);
  if (languageControl) inner.appendChild(languageControl);
  inner.appendChild(brand);
  header.appendChild(inner);

  function setActiveView(view) {
    const buttons = Array.from(navigation.children);
    const activeIndex = buttons.findIndex(button => button.dataset.view === view);
    if (activeIndex < 0) return;
    const notebookBrand = view === "engineering-notes";
    compactLogo.srcset = new URL(notebookBrand ? "../assets/brand/d2r-notebook-mark-light.svg" : "../assets/brand/d2r-notebook-mark-light.svg", import.meta.url).href;
    logo.src = new URL(notebookBrand ? "../assets/brand/d2r-notebook-logo-light.svg" : "../assets/brand/d2r-notebook-logo-light.svg", import.meta.url).href;
    navigation.style.setProperty("--nav-active-shift", `${activeIndex * 100}%`);
    buttons.forEach((button, index) => {
      button.classList.toggle("is-active", index === activeIndex);
      if (index === activeIndex) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
  }
  header.setActiveView = setActiveView;
  setActiveView(currentView);

  function handleHeaderClick(event) {
    const target = event.target;
    if (!target || typeof target.closest !== "function") return;
    const button = target.closest("button[data-view]");
    if (button && header.contains(button)) {
      onNavigate(button.dataset.view);
    }
  }

  function destroy() {
    header.removeEventListener("click", handleHeaderClick);
  }

  header.addEventListener("click", handleHeaderClick);
  header.destroy = destroy;

  return header;
}

