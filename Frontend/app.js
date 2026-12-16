import { getSite } from "./data/site.js";
import { createLocalePreference } from "./data/locale.js";
import { createLanguageSelector } from "./components/languageSelector.js";
import { getNotebook } from "./generated/notebooks/notebook.js";

import { createFooter } from "./components/footer.js";
import { createNavbar, updateNavigationLabel } from "./components/navbar.js?v=d2r-identity-5";
import { createNotebookCarousel } from "./products/notebook/components/notebookCarousel.js";
import { createNotebookMotorHero } from "./products/notebook/components/notebookMotorHero.js";
import { createArticleViewer } from "./components/articleViewer.js";
import { createSimulatorCatalog } from "./components/simulatorCatalog.js";
import { createSimulatorViewer } from "./components/simulatorViewer.js";
import { createAbout } from "./components/about.js";
import { applyCharacterReveal } from "./components/heroTextReveal.js";
import { createExperienceWorkspace } from "./products/experience-engine/components/experienceWorkspace.js";

import { parseRoute, formatRoute, parentRoute, preserveLabViewport } from "./navigation/labRoutes.js";
import { scrollToContent } from "./components/scrollToContent.js";

const app = document.querySelector("#app");
function readLabGuideData() {
  try {
    return JSON.parse(document.querySelector("#lab-guide-data")?.textContent || "{}") ?? {};
  } catch {
    return {};
  }
}
const guideData = readLabGuideData();
let labGuide = null;

// The home and Notebook never mount this optional, compact Lab resource list.
function createLabGuide(locale) {
  if (!guideData[locale]?.length) return null;
  const element = document.createElement("details");
  element.className = "lab-resource-links";
  const label = document.createElement("summary");
  const list = document.createElement("ul");
  element.append(label, list);
  function update(language) {
    label.textContent = language === "es" ? "Guía y fichas del Lab" : "Lab guide and reference pages";
    list.replaceChildren(...(guideData[language] ?? []).map(({ href, title }) => {
      const row = document.createElement("li");
      const link = document.createElement("a");
      link.href = href;
      link.hreflang = language;
      link.textContent = title;
      row.append(link);
      return row;
    }));
  }
  update(locale);
  return { element, update };
}
const localePreference = createLocalePreference();
const languageControl = createLanguageSelector(localePreference);
let site = getSite(localePreference.getLocale());
let notebook = getNotebook(localePreference.getLocale());
let activeNotebookCarousel = null;
let renderedLocale = localePreference.getLocale();
document.documentElement.lang = renderedLocale;

if (!(app instanceof HTMLElement)) {
  throw new Error('Digital2Real could not start because "#app" was not found.');
}

if (!Array.isArray(site.navigation) || site.navigation.length === 0) {
  throw new Error("Digital2Real could not start because site navigation is invalid.");
}

if (!Array.isArray(notebook)) {
  throw new Error("Digital2Real could not start because application data is invalid.");
}

const validViews = new Set(
  site.navigation
    .map(item => item?.view)
    .filter(view => typeof view === "string" && view.length > 0)
);

if (!validViews.has("engineering-notes")) {
  throw new Error('Digital2Real could not start because the required "engineering-notes" view is missing.');
}

let currentView = null;
let activeArticleViewer = null;
let activeSimulatorCatalog = null;
let activeSimulatorViewer = null;
let activeSimulatorId = null;
let activeExperienceWorkspace = null;
let activeNavbar = null;
let activeFooter = null;
let activeExperienceId = null;
let activeNotebookMotorHero = null;
let experienceLabPage = null;
let experienceLabReady = null;
let routeRevision = 0;
let requestedHash = null;
let routing = false;
let routeHasRendered = false;
let activeRoute = parseRoute(window.location.hash);
let revealObserver = null;

function focusSelector() {
  const target = document.activeElement;
  if (target?.dataset?.experienceId) return `.environment-hotspot[data-experience-id="${target.dataset.experienceId}"]`;
  if (target?.dataset?.environmentId) return `.environment-card__main[data-environment-id="${target.dataset.environmentId}"]`;
  if (target?.matches?.('.experience-workspace h2')) return target.closest('.experience-result') ? '.experience-result h2' : '.experience-workspace h2';
  if (target?.id) return `#${CSS.escape(target.id)}`;
  return null;
}

function saveNavigationPosition() {
  if (routing || window.location.hash !== requestedHash) return;
  window.history.replaceState({ ...window.history.state, d2r: {
    ...window.history.state?.d2r, hash: window.location.hash,
    scrollY: window.scrollY, focus: focusSelector()
  } }, "");
}

function navigateTo(view) {
  if (!validViews.has(view)) return;
  if (view === currentView && formatRoute({ view }) === window.location.hash) {
    scrollToContent(app.querySelector('main'), { behavior: 'instant' });
    return;
  }
  return navigateRoute({ view }, { fromPrimary: true });
}

function navigateRoute(route, { fromPrimary = false } = {}) {
  const hash = formatRoute(route);
  if (hash === window.location.hash) return;
  saveNavigationPosition();
  if (!fromPrimary && hash === formatRoute(parentRoute(activeRoute)) && window.history.state?.d2r?.previousHash === hash) {
    window.history.back();
    return;
  }
  const previousHash = window.location.hash;
  const preserve = preserveLabViewport(activeRoute, route);
  window.history.pushState({ d2r: { hash, previousHash,
    scrollY: fromPrimary ? 0 : preserve ? window.scrollY : null } }, "", hash);
  return renderRoute();
}

async function renderRoute() {
  if (requestedHash === window.location.hash) return;
  requestedHash = window.location.hash;
  const revision = ++routeRevision;
  const initialRender = !routeHasRendered;
  const position = !routeHasRendered && parseRoute(window.location.hash).experienceId
    ? null : window.history.state?.d2r;
  routing = true;
  let route = parseRoute(window.location.hash);
  // Stop old hero/Player smooth scrolling before its content is replaced, including Back/Forward.
  if (activeRoute.experienceId || !route.environmentId) {
    window.scrollTo({ top: window.scrollY, left: 0, behavior: 'instant' });
  }
  renderView(route.view);
  if (route.view === 'experience-lab') {
    if (labGuide) labGuide.element.hidden = Boolean(route.environmentId || route.scenarioId);
    await experienceLabReady;
    if (revision !== routeRevision) return;
    activeSimulatorCatalog.element.hidden = Boolean(route.environmentId || route.scenarioId);
    try {
      route = await activeExperienceWorkspace.restoreRoute(route);
      activeSimulatorCatalog.element.hidden = Boolean(route.environmentId || route.scenarioId);
      if (labGuide) labGuide.element.hidden = activeSimulatorCatalog.element.hidden;
    } catch {
      if (revision !== routeRevision) return;
      activeRoute = route;
      routing = false;
      scrollToContent(activeExperienceWorkspace.element.querySelector('[role="alert"] h2'), { focus: true });
      return;
    }
    if (revision !== routeRevision) return;
  }
  if (!route.environmentId || activeRoute.experienceId) {
    // Align primary views and restored Player exits after the new layout has reached the browser's rendering frame.
    await new Promise(resolve => window.requestAnimationFrame(resolve));
    if (revision !== routeRevision) return;
  }
  if (route.note && !notebook.some(article => article.slug === route.note)) route = { view: route.view };
  activeRoute = route;
  updateFooterVisibility();
  routeHasRendered = true;
  const hash = formatRoute(route);
  if (hash !== window.location.hash) window.history.replaceState({ ...window.history.state,
    d2r: { ...position, hash } }, "", hash);
  requestedHash = hash;
  const target = route.previewId
    ? app.querySelector('.environment-popover button')
    : route.view === 'experience-lab' && (route.environmentId || route.scenarioId) ? activeExperienceWorkspace.element.querySelector('h1, h2')
      : app.querySelector('main');
  if (Number.isFinite(position?.scrollY)) {
    if (!route.environmentId || Math.abs(window.scrollY - position.scrollY) > 1) {
      window.scrollTo({ top: position.scrollY, left: 0, behavior: 'instant' });
    }
    // Keep the preview position when entering an Experience, but expose a title
    // that the taller mobile header would otherwise cover.
    if (route.experienceId && target) {
      const headerBottom = activeNavbar?.getBoundingClientRect().bottom ?? 0;
      const titleTop = target.getBoundingClientRect().top;
      if (titleTop < headerBottom + 8) {
        window.scrollTo({ top: Math.max(0, window.scrollY + titleTop - headerBottom - 8), left: 0, behavior: 'instant' });
      }
    }
  } else if (!route.previewId) {
    const content = route.view === 'experience-lab' && (route.environmentId || route.scenarioId)
      ? activeExperienceWorkspace.element.querySelector('h1, h2') : app.querySelector('main');
    scrollToContent(content, { behavior: 'instant' });
  }
  let previousFocus = null;
  try { previousFocus = position?.focus ? app.querySelector(position.focus) : null; } catch { /* stale focus key */ }
  const focus = initialRender ? null : previousFocus ?? target;
  if (focus && !focus.matches('button, a[href], input, [tabindex]')) focus.setAttribute('tabindex', '-1');
  focus?.focus({ preventScroll: true });
  routing = false;
  saveNavigationPosition();
  if (route.note) openArticle(notebook.find(article => article.slug === route.note));
}

function renderView(view) {
  if (view === currentView) {
    return;
  }

  disconnectRevealObserver();
  activeNotebookMotorHero?.destroy();
  activeNotebookMotorHero = null;
  activeNotebookCarousel = null;
  closeArticle();
  closeSimulatorViewer();

  const main = document.createElement("main");
  main.className = "app-main";

  const viewRenderers = {
    "engineering-notes": renderEngineeringNotesView,
    "experience-lab": renderExperienceLabView,
    about: () => createAbout(site)
  };

  const renderCurrentView = viewRenderers[view] ?? viewRenderers["engineering-notes"];
  currentView = view;

  main.appendChild(renderCurrentView());
  if (activeNavbar) {
    activeNavbar.setActiveView(currentView);
    app.querySelector('.app-main')?.replaceWith(main);
  } else {
    activeNavbar = createNavbar(site, currentView, navigateTo, { languageControl: languageControl.element });
    activeFooter = createFooter(site);
    app.replaceChildren(activeNavbar, main, activeFooter.element);
  }
  updateFooterVisibility();
  updateNavigationLanguage();
  activeNotebookMotorHero?.initialise(main.querySelector(".notes-section"));

  initialiseRevealAnimations();
}

function renderEngineeringNotesView() {
  const section = document.createElement("section");
  section.className = "engineering-view";
  section.setAttribute("aria-labelledby", "home-title");

  section.innerHTML = `
    <header class="editorial-hero reveal">
      <h1 id="home-title">${site.home.title}</h1>
      <button class="editorial-hero__arrow" type="button" aria-label="${site.home.notebookLabel}">
        <svg viewBox="0 0 100 120" aria-hidden="true" focusable="false">
          <path d="M12 10 C80 10 82 48 66 100 M48 78 L66 101 L88 83" />
        </svg>
      </button>
    </header>

    <section class="notes-section" aria-labelledby="notes-title">
      <header class="section-introduction reveal">
        <div>
          <h2 id="notes-title">${site.engineeringNotes.title}</h2>
        </div>
      </header>
      <div class="notebook-notes-composition">
        <div class="notebook-motor-host"></div>
        <div class="notebook-carousel-host"></div>
      </div>
    </section>

  `;

  const heroHeading = section.querySelector(".editorial-hero h1");
  if (heroHeading instanceof HTMLElement) applyCharacterReveal(heroHeading, { stagger: 32, duration: 480 });
  section.querySelector('.editorial-hero__arrow').addEventListener('click', () => {
    scrollToContent(section.querySelector('#notes-title'), { focus: true });
  });

  const carouselHost = section.querySelector(".notebook-carousel-host");
  const motorHost = section.querySelector(".notebook-motor-host");

  if (!(carouselHost instanceof HTMLElement) || !(motorHost instanceof HTMLElement)) {
    throw new Error("Digital2Real could not render the Engineering Notes composition.");
  }

  activeNotebookCarousel = createNotebookCarousel(notebook, openArticle);
  carouselHost.appendChild(activeNotebookCarousel.element);
  activeNotebookMotorHero = createNotebookMotorHero();
  motorHost.appendChild(activeNotebookMotorHero.element);

  return section;
}

function renderExperienceLabView() {
  if (experienceLabPage) return experienceLabPage;
  const page = document.createElement("div");
  page.className = "experience-lab-view";
  activeSimulatorCatalog = createSimulatorCatalog(site.simulators, openSimulator);
  const simulatorCatalog = activeSimulatorCatalog.element;
  const workspace = createExperienceWorkspace({
    localePreference,
    onNavigate: navigateRoute,
    onExperienceChange: experienceId => {
      if (activeExperienceWorkspace !== workspace) return;
      activeExperienceId = experienceId;
      updateFooterVisibility();
    }
  });
  activeExperienceWorkspace = workspace;
  page.append(simulatorCatalog, workspace.element);
  labGuide = createLabGuide(renderedLocale);
  if (labGuide) page.append(labGuide.element);
  experienceLabPage = page;
  experienceLabReady = workspace.initialise();
  return page;
}

function openSimulator(simulator, returnFocusTo) {
  closeSimulatorViewer();
  activeSimulatorId = simulator.id;
  activeSimulatorViewer = createSimulatorViewer(simulator, closeSimulatorViewer, returnFocusTo);
  activeSimulatorViewer.activate();
  updateFooterVisibility();
}

function closeSimulatorViewer() {
  const viewer = activeSimulatorViewer;
  if (!viewer) return;
  activeSimulatorViewer = null;
  activeSimulatorId = null;
  viewer.destroy();
  updateFooterVisibility();
}

function updateFooterVisibility() {
  if (labGuide) labGuide.element.hidden = Boolean(activeSimulatorId || activeRoute.environmentId || activeRoute.scenarioId);
  if (activeFooter) activeFooter.element.hidden = Boolean(activeSimulatorId || (currentView === "experience-lab" && activeExperienceId));
}

export async function openExperience(experienceId) {
  if (typeof experienceId !== "string" || !experienceId.trim()) throw new Error("openExperience requires a non-empty experience identifier.");
  if (!activeExperienceWorkspace) await navigateRoute({ view: "experience-lab" });
  await experienceLabReady;
  await navigateRoute(activeExperienceWorkspace.experienceRoute(experienceId));
  return activeExperienceWorkspace.getState();
}

function openArticle(article, opener) {
  closeArticle();

  const viewer = createArticleViewer(article, () => {
    closeArticle();
    if (activeRoute.note) navigateRoute({ view: "engineering-notes" });
  }, opener, { languageControl: languageControl.element });
  activeArticleViewer = viewer;
  document.body.appendChild(viewer.element);
  viewer.activate();
}

function closeArticle() {
  if (!activeArticleViewer) {
    return;
  }

  const viewer = activeArticleViewer;
  activeArticleViewer = null;
  viewer.destroy();
  if (document.activeElement === document.body) {
    activeNotebookCarousel?.element.querySelector('[aria-current="true"]')?.focus();
  }
}

function initialiseRevealAnimations() {
  const reveals = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    reveals.forEach(element => element.classList.add("is-visible"));
    return;
  }

  revealObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-visible");
        revealObserver?.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -5% 0px"
    }
  );

  reveals.forEach(element => revealObserver.observe(element));
}

function disconnectRevealObserver() {
  revealObserver?.disconnect();
  revealObserver = null;
}

localePreference.subscribe((locale, pending) => {
  if (pending || locale === renderedLocale) return;
  renderedLocale = locale;
  site = getSite(locale);
  notebook = getNotebook(locale);
  document.documentElement.lang = locale;
  labGuide?.update(locale);
  activeSimulatorCatalog?.update(site.simulators);
  const activeSimulator = site.simulators.find(simulator => simulator.id === activeSimulatorId);
  if (activeSimulator) activeSimulatorViewer?.update(activeSimulator);
  activeNotebookCarousel?.updateArticles(notebook);
  if (activeArticleViewer) activeArticleViewer.updateArticle(notebook.find(article => article.id === activeArticleViewer.getArticleId()));
  const textUpdates = {
    ".editorial-hero h1": site.home.title,
    "#notes-title": site.engineeringNotes.title
  };
  if (currentView === "engineering-notes") for (const [selector, text] of Object.entries(textUpdates)) {
    const element = app.querySelector(selector);
    if (element) {
      element.textContent = text;
      if (selector === ".editorial-hero h1") applyCharacterReveal(element, { stagger: 32, duration: 480 });
    }
  }
  if (currentView === 'about') {
    disconnectRevealObserver();
    app.querySelector('.about-view')?.replaceWith(createAbout(site));
    initialiseRevealAnimations();
  }
  app.querySelector('.editorial-hero__arrow')?.setAttribute('aria-label', site.home.notebookLabel);
  updateNavigationLanguage();
  activeFooter?.update(site);
});

function updateNavigationLanguage() {
  for (const item of site.navigation) {
    const link = activeNavbar?.querySelector(`.topbar__link[data-view="${item.view}"]`);
    if (link) updateNavigationLabel(link, item.label);
  }
  const es = localePreference.getLocale() === "es";
  activeNavbar?.querySelector(".brand")?.setAttribute("aria-label", es ? "Ir a notas de ingenier\u00eda" : "Go to Engineering Notes");
  activeNavbar?.querySelector(".topbar__nav")?.setAttribute("aria-label", es ? "Navegaci\u00f3n principal" : "Main navigation");
}

window.history.scrollRestoration = 'manual';
window.addEventListener("hashchange", renderRoute);
window.addEventListener("popstate", renderRoute);
window.addEventListener("scroll", saveNavigationPosition, { passive: true });
window.addEventListener("focusin", saveNavigationPosition);
window.addEventListener("pagehide", event => { if (!event.persisted) activeExperienceWorkspace?.destroy(); });
window.openExperience = openExperience;
renderRoute();
