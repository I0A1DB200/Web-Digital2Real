import { findScenario, scenarios, simulatorContext } from "../../../simulators/framework/diagnostic-scenarios.js";
import { experienceUiCopy, supportedLocale, localeStorage, readLocale, saveLocale } from "./experienceLocale.js";
import { createEnvironmentNavigator } from "./environmentNavigator.js?v=d2r-env-002-theory-1";
import { createEnvironmentProgressStore } from "./environmentProgressStore.js";
import { scrollWorkspaceToTop } from "./scrollWorkspace.js";

const defaultBaseUrl = "./generated/experience-engine";

export function createExperienceWorkspace({
  baseUrl = defaultBaseUrl,
  fetchImpl = globalThis.fetch?.bind(globalThis),
  importPlayer = location => import(location),
  documentRef = globalThis.document,
  progressStore = createEnvironmentProgressStore(),
  preferenceStorage = localeStorage(),
  localePreference = null,
  windowRef = globalThis.window,
  onExperienceChange = () => {},
  onNavigate = null
} = {}) {
  if (!documentRef || typeof documentRef.createElement !== "function") {
    throw new Error("Experience Workspace requires a document.");
  }
  if (typeof fetchImpl !== "function" || typeof importPlayer !== "function") {
    throw new Error("Experience Workspace requires fetch and module import boundaries.");
  }
  let locale = localePreference?.getLocale() ?? readLocale(preferenceStorage, documentRef.documentElement?.lang);
  let workspaceUi = experienceUiCopy(locale);

  const element = documentRef.createElement("section");
  element.className = "experience-workspace";
  element.setAttribute("aria-live", "polite");

  let catalog = null;
  let player = null;
  let navigator = null;
  let activeExperienceId = null;
  let activeEnvironmentId = null;
  let completionRecorded = false;
  let destroyed = false;
  let switchingLanguage = false;
  let loadingExperience = false;
  let loadingCatalog = false;
  let commands = [];
  let languageError = false;
  let currentContent = null;
  let requestRevision = 0;
  const sessions = new Map();
  const theoryRequests = new Map();

  function show(content) {
    currentContent = content;
    element.setAttribute("lang", locale);
    if (languageError) {
      const message = createElement(documentRef, "p", "experience-language__error");
      message.textContent = workspaceUi.languageFailed;
      message.setAttribute("role", "alert");
      element.replaceChildren(message, content);
    } else element.replaceChildren(content);
  }

  async function setLanguage(requested) {
    const nextLocale = supportedLocale(requested);
    if (destroyed || switchingLanguage || loadingExperience || loadingCatalog || nextLocale === locale) return false;
    const languageRevision = requestRevision;
    switchingLanguage = true;
    languageError = false;
    const previousContent = currentContent;
    if (previousContent) { previousContent.inert = true; show(previousContent); }
    let nextNavigator = null;
    try {
      let nextPlayer = player;
      if (player) {
        const item = catalog.experiences.find(item => item.id === activeExperienceId);
        const [artifact, playerModule] = await Promise.all([
          loadJson(`${baseUrl}/${selectArtifactPath(item, nextLocale)}`, fetchImpl),
          importPlayer(resolveModuleUrl(`${baseUrl}/player/experiencePlayer.js`, documentRef))
        ]);
        nextPlayer = new playerModule.ExperiencePlayer({ experience: artifact });
        // Reapply only this session's accepted commands to a detached Player.
        // No UI, completion registration or persistence occurs during replay.
        commands.forEach(([method, argument]) => nextPlayer[method](argument));
        if (JSON.stringify(sessionPosition(nextPlayer.getState())) !== JSON.stringify(sessionPosition(player.getState()))) {
          throw new Error("Localized Experience changed the session contract.");
        }
      }
      const view = navigator?.getViewState();
      if (catalog) {
        nextNavigator = buildNavigator(nextLocale);
        await nextNavigator.restoreView(view);
      }
      if (destroyed || languageRevision !== requestRevision) { nextNavigator?.destroy(); return false; }
      locale = nextLocale;
      workspaceUi = experienceUiCopy(locale);
      if (!localePreference) saveLocale(preferenceStorage, locale);
      navigator?.destroy();
      navigator = nextNavigator;
      player = nextPlayer;
      switchingLanguage = false;
      if (player) renderPlayer();
      else if (navigator && view?.environmentId) show(navigator.element);
      else if (navigator) showCatalog();
      else await initialise();
      return true;
    } catch {
      nextNavigator?.destroy();
      if (!destroyed && languageRevision === requestRevision) {
        languageError = true;
        switchingLanguage = false;
        if (previousContent) show(previousContent);
      }
      return false;
    } finally {
      switchingLanguage = false;
      if (previousContent) previousContent.inert = false;

    }
  }

  async function initialise() {
    loadingCatalog = true;
    renderStatus(workspaceUi.loadingLab);
    try {
      catalog = await loadJson(`${baseUrl}/catalog.json`, fetchImpl);
      assertCatalog(catalog);
      loadingCatalog = false;
      if (!destroyed) renderCatalog();
    } catch {
      loadingCatalog = false;
      catalog = null;
      if (!destroyed) renderError();
    }
    return controller;
  }

  function saveSession() {
    if (player && activeExperienceId) sessions.set(activeExperienceId, {
      player, commands, completionRecorded, environmentId: activeEnvironmentId
    });
  }

  async function openExperience(experienceId, environmentId = null) {
    if (destroyed) throw new Error("Experience Workspace has been destroyed.");
    if (switchingLanguage) return null;
    const revision = ++requestRevision;
    saveSession();
    loadingExperience = true;
    try {
      if (!catalog) {
        catalog = await loadJson(`${baseUrl}/catalog.json`, fetchImpl);
        assertCatalog(catalog);
      }
      const item = localizeCatalogItem(catalog.experiences.find(item => item.id === experienceId), locale);
      if (!item) throw new Error(`Experience ${experienceId} is not available.`);
      const saved = sessions.get(item.id);
      let nextPlayer = saved?.player;
      if (!nextPlayer || nextPlayer.getState().experience.language !== locale) {
        const [artifact, playerModule] = await Promise.all([
          loadJson(`${baseUrl}/${selectArtifactPath(item, locale)}`, fetchImpl),
          importPlayer(resolveModuleUrl(`${baseUrl}/player/experiencePlayer.js`, documentRef))
        ]);
        nextPlayer = new playerModule.ExperiencePlayer({ experience: artifact });
        saved?.commands.forEach(([method, arg]) => nextPlayer[method](arg));
      }
      if (destroyed || revision !== requestRevision) return null;
      player = nextPlayer;
      commands = saved?.commands ?? [];
      activeExperienceId = item.id;
      activeEnvironmentId = environmentId;
      completionRecorded = saved?.completionRecorded ?? false;
      loadingExperience = false;
      onExperienceChange(item.id);
      renderPlayer();
      if (!onNavigate) scrollWorkspaceToTop(windowRef, element);
      return player.getState();
    } catch (error) {
      if (revision !== requestRevision || destroyed) return null;
      loadingExperience = false;
      renderError();
      throw error;
    }
  }

  function experienceRoute(experienceId, environmentId = null) {
    const item = catalog?.experiences.find(item => item.id === experienceId);
    if (!item) return { view: "experience-lab" };
    const environment = catalog.environments.find(env => (!environmentId || env.id === environmentId)
      && env.hotspots.some(h => h.experienceEditorialId === item.editorialId));
    return environment ? { view: "experience-lab", environmentId: environment.id, experienceId }
      : { view: "experience-lab" };
  }

  async function restoreRoute(route) {
    if (!catalog || destroyed) return { view: "experience-lab" };
    if (switchingLanguage) { ++requestRevision; switchingLanguage = false; }
    const base = { view: "experience-lab" };
    const scenario = findScenario(route.scenarioId);
    if (scenario && catalog.experiences.some(item => item.id === scenario.experience && item.access === "free")) {
      await openExperience(scenario.experience);
      return { ...base, scenarioId: scenario.id };
    }
    const environment = catalog.environments.find(env => env.id === route.environmentId);
    const id = route.experienceId ?? route.previewId;
    const item = catalog.experiences.find(item => item.id === id);
    let resolved = environment ? { ...base, environmentId: environment.id } : base;
    if (environment && item && environment.hotspots.some(h => h.experienceEditorialId === item.editorialId)) {
      resolved = { ...resolved, ...(route.experienceId ? { experienceId: id } : { previewId: id }) };
    } else if (environment && Number.isInteger(route.theorySectionIndex)
      && route.theorySectionIndex >= 0 && route.theorySectionIndex < (environment.theory?.sectionIds?.length ?? 0)) {
      resolved.theorySectionIndex = route.theorySectionIndex;
    }
    if (resolved.experienceId) {
      await openExperience(resolved.experienceId, resolved.environmentId);
    } else {
      const revision = ++requestRevision;
      loadingExperience = false;
      saveSession();
      player = null;
      activeExperienceId = null;
      activeEnvironmentId = null;
      commands = [];
      onExperienceChange(null);
      await navigator.restoreView({ environmentId: resolved.environmentId,
        hotspotId: resolved.previewId ? item.editorialId : null,
        theorySectionIndex: resolved.theorySectionIndex ?? null });
      if (!destroyed && revision === requestRevision) {
        if (resolved.environmentId) show(navigator.element);
        else showCatalog();
      }
    }
    return resolved;
  }

  function startExperience() {
    requirePlayer();
    player.start();
    commands.push(["start"]);
    renderPlayer();
    scrollWorkspaceToTop(windowRef, element);
  }

  function continueExperience() {
    requirePlayer();
    const leavingResult = player.getState().interaction === "result";
    player.continue();
    commands.push(["continue"]);
    renderPlayer(leavingResult);
    scrollWorkspaceToTop(windowRef, element);
  }

  function selectDecision(decisionId) {
    requirePlayer();
    const before = player.getState();
    player.selectDecision(decisionId);
    commands.push(["selectDecision", decisionId]);
    renderPlayer();
    const after = player.getState();
    const advanced = before.currentStage?.id !== after.currentStage?.id
      || before.interaction !== after.interaction
      || before.completionStatus !== after.completionStatus;
    if (advanced) scrollWorkspaceToTop(windowRef, element);
  }

  function restartExperience() {
    requirePlayer();
    player.reset();
    commands = [];
    completionRecorded = false;
    renderPlayer();
    scrollWorkspaceToTop(windowRef, element);
  }

  function closeExperience() {
    if (onNavigate) {
      return onNavigate(activeEnvironmentId
        ? { view: "experience-lab", environmentId: activeEnvironmentId, previewId: activeExperienceId }
        : { view: "experience-lab" });
    }
    saveSession();
    player = null;
    commands = [];
    onExperienceChange(null);
    navigator.restore();
    show(navigator.element);
    activeExperienceId = null;
    activeEnvironmentId = null;
    completionRecorded = false;
  }

  function renderPlayer(focusContent = false) {
    const state = player.getState();
    if (state.completionStatus === "completed"
      && activeExperienceId && !completionRecorded) {
      const environment = catalog.environments.find(item => item.id === activeEnvironmentId);
      if (environment?.contractVersion === "2.0.0") {
        progressStore.recordExperienceResult(activeEnvironmentId, activeExperienceId, createExperienceProgressResult(state));
        navigator?.refreshProgress();
      } else {
        progressStore.complete(activeExperienceId);
        navigator?.completeExperience(activeExperienceId);
      }
      completionRecorded = true;
    }
    const presentation = ExperienceWorkspace({
      documentRef,
      projection: createWorkspaceProjection(state, baseUrl),
      onStart: startExperience,
      onContinue: continueExperience,
      onDecision: selectDecision,
      onRestart: restartExperience,
      onClose: closeExperience
    });
    const scenario = scenarios.find(item => item.experience === activeExperienceId);
    if (scenario) {
      const language = state.experience.language;
      const link = documentRef.createElement("a");
      link.className = "experience-simulator-context";
      link.textContent = language === "en" ? "Open read-only 3D context" : "Abrir contexto 3D de solo lectura";
      link.href = simulatorContext(scenario, language);
      link.target = "_blank";
      link.rel = "noopener";
      presentation.prepend(link);
    }
    presentation.setAttribute("lang", state.experience.language);
    show(presentation);
    if (state.interaction === "result" || focusContent) {
      const heading = element.querySelector?.("h2");
      heading?.setAttribute("tabindex", "-1");
      heading?.focus({ preventScroll: true });
    }
  }

  function renderCatalog() {
    onExperienceChange(null);
    player = null;
    commands = [];
    activeExperienceId = null;
    activeEnvironmentId = null;
    completionRecorded = false;
    navigator?.destroy();
    catalog.environments.filter(item => item.contractVersion === "2.0.0").forEach(environment => {
      const experienceIds = environment.hotspots.map(hotspot =>
        catalog.experiences.find(item => item.editorialId === hotspot.experienceEditorialId)?.id).filter(Boolean);
      progressStore.registerEnvironment({
        environmentId: environment.id,
        contractVersion: environment.contractVersion,
        experienceIds,
        theorySectionIds: environment.theory?.sectionIds ?? []
      });
    });
    navigator = buildNavigator(locale);
    showCatalog();
  }

  function showCatalog() {
    const cases = scenarios.filter(scenario => catalog.experiences.some(item =>
      item.id === scenario.experience && item.access === "free"));
    if (!cases.length) {
      show(navigator.element);
      return;
    }
    const root = createElement(documentRef, "div", "experience-lab-cases");
    const casesSection = createElement(documentRef, "section", "experience-panel");
    appendText(documentRef, casesSection, "h2", "", locale === "en" ? "Simulator diagnostic cases" : "Casos de diagnóstico de simuladores");
    for (const scenario of cases) {
      const open = createButton(documentRef, scenario.title[locale], "experience-action");
      open.addEventListener("click", () => onNavigate
        ? onNavigate({ view: "experience-lab", scenarioId: scenario.id })
        : openExperience(scenario.experience));
      casesSection.append(open);
    }
    root.append(casesSection, navigator.element);
    show(root);
  }

  function buildNavigator(targetLocale) {
    return createEnvironmentNavigator({
      locale: targetLocale,
      documentRef,
      baseUrl,
      environments: catalog.environments,
      experiences: catalog.experiences.map(item => (
        localizeCatalogItem(item, targetLocale)
      )),
      onOpenExperience: (id, env) => onNavigate
        ? onNavigate(experienceRoute(id, env)) : openExperience(id, env),
      onNavigate: onNavigate ? view => {
        const item = catalog.experiences.find(item => item.editorialId === view.hotspotId);
        return onNavigate({ view: "experience-lab", ...(view.environmentId ? { environmentId: view.environmentId } : {}),
          ...(item ? { previewId: item.id } : {}),
          ...(Number.isInteger(view.theorySectionIndex) ? { theorySectionIndex: view.theorySectionIndex } : {}) });
      } : null,
      onOpenTheory: async environment => {
        const theoryLocale = selectTheoryLocale(environment.theory, targetLocale);
        const path = `${baseUrl}/${environment.theory.locales[theoryLocale]}`;
        if (!theoryRequests.has(path)) {
          theoryRequests.set(path, loadJson(path, fetchImpl).catch(error => {
            theoryRequests.delete(path);
            throw error;
          }));
        }
        const theory = await theoryRequests.get(path);
        const experienceIds = environment.hotspots.map(hotspot =>
          catalog.experiences.find(item => item.editorialId === hotspot.experienceEditorialId)?.id).filter(Boolean);
        progressStore.registerEnvironment({
          environmentId: environment.id, contractVersion: environment.contractVersion,
          experienceIds, theorySectionIds: theory.sections.map(section => section.id)
        });
        return theory;
      },
      onTheorySectionCompleted: (environmentId, sectionId) => progressStore.markTheorySectionCompleted(environmentId, sectionId),
      progressStore,
      windowRef
    });
  }

  function renderStatus(message) {
    const status = createElement(documentRef, "div", "experience-workspace__status");
    status.setAttribute("role", "status");
    appendText(documentRef, status, "p", "", message);
    show(status);
  }

  function renderError() {
    const panel = createElement(documentRef, "div", "experience-workspace__status experience-workspace__status--error");
    panel.setAttribute("role", "alert");
    appendText(documentRef, panel, "span", "experience-workspace__eyebrow", workspaceUi.experienceUnavailable);
    appendText(documentRef, panel, "h2", "", workspaceUi.labUnavailable);
    appendText(documentRef, panel, "p", "", workspaceUi.unavailable);
    const back = createButton(documentRef, workspaceUi.backToLab, "experience-action");
    back.addEventListener("click", () => onNavigate ? onNavigate({ view: "experience-lab" }) : catalog ? renderCatalog() : initialise());
    panel.appendChild(back);
    show(panel);
  }

  function requirePlayer() {
    if (!player) throw new Error("No experience is open.");
  }

  const releaseLocaleGuard = localePreference?.beforeChange(setLanguage);

  function destroy() {
    releaseLocaleGuard?.();
    destroyed = true;
    ++requestRevision;
    sessions.clear();
    navigator?.destroy();
    player = null;
    catalog = null;
    navigator = null;
    activeExperienceId = null;
    activeEnvironmentId = null;
    element.replaceChildren();
  }

  const controller = Object.freeze({
    element,
    initialise,
    setLanguage,
    getLocale: () => locale,
    openExperience,
    restoreRoute,
    experienceRoute,
    getState: () => player?.getState() ?? null,
    destroy
  });
  return controller;
}

function sessionPosition(state) {
  return {
    id: state.experience.id, version: state.experience.contentVersion,
    state: state.state, interaction: state.interaction,
    completionStatus: state.completionStatus, progress: state.progress,
    stage: state.currentStage?.id, selectedDecision: state.selectedDecision,
    decisions: state.decisionHistory.map(item => [item.stageId, item.decisionId]),
    attempts: state.attemptsByDecision, resolved: state.resolvedDecisions,
    evidence: state.unlockedEvidence, evaluation: state.evaluationResult
  };
}

export function createExperienceProgressResult(state) {
  if (state?.completionStatus !== "completed") {
    throw new TypeError("Experience progress requires a completed Player state.");
  }
  return Object.freeze({ completed: true, mastered: state.evaluationResult?.mastered === true });
}

function selectTheoryLocale(theory, requested) {
  if (!theory?.locales) throw new Error("Environment Theory is unavailable.");
  const normalized = typeof requested === "string" ? requested.toLowerCase().split("-")[0] : "";
  return Object.hasOwn(theory.locales, normalized) ? normalized : theory.defaultLocale;
}

export function createWorkspaceProjection(state, baseUrl = "") {
  if (!state) return Object.freeze({ phase: "catalog" });
  const projectAsset = asset => ({
    ...asset,
    src: baseUrl ? `${baseUrl}/${asset.src}` : asset.src
  });
  const cover = state.visual?.assets?.find(asset => asset.id === state.visual.cover_asset_id);
  return Object.freeze({
    phase: state.interaction,
    title: state.experience.title,
    summary: state.experience.summary,
    language: state.experience.language,
    status: state.completionStatus,
    progress: state.progress,
    context: state.context,
    stage: state.currentStage,
    selectedDecision: state.currentStage?.decisions.find(
      decision => decision.id === state.selectedDecision
    ) ?? null,
    decisionHistory: state.decisionHistory,
    feedback: state.feedback ?? null,
    evaluationResult: state.evaluationResult ?? null,
    visual: state.visual,
    cover: cover ? projectAsset(cover) : null,
    media: state.media.map(projectAsset),
    result: state.result ? {
      evidence: state.result.evidence.map(evidence => ({
        ...evidence,
        media: evidence.media.map(projectAsset)
      }))
    } : null,
    completion: state.completion
  });
}

export function ExperienceWorkspace({
  documentRef,
  projection,
  onStart,
  onContinue,
  onDecision,
  onRestart,
  onClose
}) {
  const ui = experienceUiCopy(projection.language);
  const shell = createElement(documentRef, "div", "experience-workspace__shell experience-workspace__shell--interactive");
  shell.appendChild(ExperienceHeader({ documentRef, projection, onClose, ui }));

  if (!["start", "completion"].includes(projection.phase)) {
    shell.appendChild(ProgressIndicator({ documentRef, progress: projection.progress, ui }));
  }

  if (projection.phase === "start") {
    shell.appendChild(createIntroduction(documentRef, projection, onStart, true, ui));
  } else if (projection.phase === "introduction") {
    shell.appendChild(createIntroduction(documentRef, projection, onContinue, false, ui));
  } else if (projection.phase === "stage") {
    const stageLayout = createElement(
      documentRef,
      "div",
      projection.media.length
        ? "experience-stage-layout experience-stage-layout--with-media"
        : "experience-stage-layout"
    );
    const stageContent = createElement(documentRef, "div", "experience-stage-layout__content");
    stageContent.appendChild(StagePanel({ documentRef, stage: projection.stage, ui }));
    if (projection.media.length) {
      const stageMedia = createElement(documentRef, "div", "experience-stage-layout__media");
      stageMedia.appendChild(MediaPanel({ documentRef, media: projection.media, ui }));
      stageLayout.appendChild(stageContent);
      stageLayout.appendChild(stageMedia);
    } else {
      stageLayout.appendChild(stageContent);
    }
    if (projection.stage.decisions.length) {
      stageContent.appendChild(DecisionPanel({ documentRef, decisions: projection.stage.decisions, feedback: projection.feedback, onDecision, ui }));
    } else {
      stageContent.appendChild(ContinuePanel({ documentRef, onContinue, ui }));
    }
    shell.appendChild(stageLayout);
  } else if (projection.phase === "result") {
    shell.appendChild(ResultPanel({ documentRef, result: projection.result, onContinue, ui }));
  } else if (projection.phase === "selection") {
    shell.appendChild(SelectionPanel({
      documentRef,
      decision: projection.selectedDecision,
      onContinue,
      finalStage: projection.progress.currentStage === projection.progress.totalStages,
      ui
    }));
  } else if (projection.phase === "completion") {
    shell.appendChild(CompletionPanel({ documentRef, projection, onRestart, ui }));
  }

  return shell;
}

export function ExperienceHeader({ documentRef, projection, onClose, ui = experienceUiCopy(projection.language) }) {
  const header = createElement(documentRef, "header", "experience-header");
  const copy = createElement(documentRef, "div", "");
  appendText(documentRef, copy, "span", "experience-workspace__eyebrow", ui.engine);
  appendText(documentRef, copy, "h1", "", projection.title);
  appendText(documentRef, copy, "p", "experience-workspace__lede", projection.summary);
  header.appendChild(copy);
  const close = createButton(documentRef, ui.allExperiences, "experience-action experience-action--quiet");
  close.addEventListener("click", onClose);
  header.appendChild(close);
  return header;
}

export function StagePanel({ documentRef, stage, ui = experienceUiCopy() }) {
  const panel = createElement(documentRef, "section", "experience-panel experience-stage");
  panel.setAttribute("aria-labelledby", "experience-stage-title");
  appendText(documentRef, panel, "span", "experience-panel__label", ui.currentSituation);
  const title = appendText(documentRef, panel, "h2", "", stage.title);
  title.id = "experience-stage-title";
  appendText(documentRef, panel, "p", "experience-stage__situation", stage.situation);
  if (stage.objective) appendText(documentRef, panel, "p", "experience-stage__objective", stage.objective);
  return panel;
}

export function DecisionPanel({ documentRef, decisions, feedback, onDecision, ui = experienceUiCopy() }) {
  const panel = createElement(documentRef, "section", "experience-panel");
  appendText(documentRef, panel, "span", "experience-panel__label", ui.engineeringDecision);
  appendText(documentRef, panel, "h2", "", ui.whatNext);
  const list = createElement(documentRef, "div", "experience-decisions");
  decisions.forEach((decision, index) => {
    const button = createButton(documentRef, "", "experience-decision");
    appendText(documentRef, button, "span", "experience-decision__index", String(index + 1).padStart(2, "0"));
    appendText(documentRef, button, "span", "experience-decision__action", decision.action);
    button.addEventListener("click", () => onDecision(decision.id));
    list.appendChild(button);
  });
  panel.appendChild(list);
  if (feedback?.message) {
    const notice = appendText(documentRef, panel, "p", "experience-stage__objective", feedback.message);
    notice.setAttribute("role", "status");
  }
  return panel;
}

export function ContinuePanel({ documentRef, onContinue, ui = experienceUiCopy() }) {
  const panel = createElement(documentRef, "section", "experience-panel");
  appendText(documentRef, panel, "span", "experience-panel__label", ui.incidentObserved);
  const button = createButton(
    documentRef,
    ui.continue,
    "experience-action experience-action--primary"
  );
  button.addEventListener("click", onContinue);
  panel.appendChild(button);
  return panel;
}

export function ResultPanel({ documentRef, result, onContinue, ui = experienceUiCopy() }) {
  const panel = createElement(documentRef, "section", "experience-panel experience-result");
  panel.setAttribute("aria-labelledby", "experience-result-title");
  const title = appendText(documentRef, panel, "h2", "", ui.result);
  title.id = "experience-result-title";
  result.evidence.forEach(evidence => {
    const group = createElement(documentRef, "section", "experience-result__evidence");
    appendText(documentRef, group, "h3", "", evidence.source);
    appendText(documentRef, group, "p", "experience-stage__situation", evidence.content);
    if (evidence.media.length) group.appendChild(MediaPanel({
      documentRef, media: evidence.media, ui, label: ui.evidenceMedia, showLoadErrors: true
    }));
    panel.appendChild(group);
  });
  const button = createButton(documentRef, ui.continue, "experience-action experience-action--primary");
  button.addEventListener("click", onContinue);
  panel.appendChild(button);
  return panel;
}

export function MediaPanel({ documentRef, media, ui = experienceUiCopy(), label = ui.stageMedia, showLoadErrors = false }) {
  const panel = createElement(documentRef, "section", "experience-panel experience-media");
  panel.setAttribute("aria-label", label);
  media.forEach(asset => {
    const figure = createElement(documentRef, "figure", "experience-media__item");
    let element;
    let zoomButton = null;
    if (asset.type === "video") {
      element = createElement(documentRef, "video", "experience-media__asset");
      element.autoplay = asset.autoplay === true;
      element.loop = asset.loop === true;
      element.muted = true;
      element.playsInline = true;
      element.controls = true;
      element.setAttribute("aria-label", asset.alt);
    } else {
      element = createElement(documentRef, "img", "experience-media__asset");
      element.alt = asset.alt;
    }
    if (showLoadErrors) {
      let failed = false;
      element.addEventListener("error", () => {
        if (failed) return;
        failed = true;
        element.remove();
        zoomButton?.remove();
        const notice = appendText(documentRef, figure, "p", "experience-stage__objective", ui.mediaUnavailable(asset.alt));
        notice.setAttribute("role", "status");
      });
    }
    element.src = asset.src;
    figure.appendChild(element);
    if (asset.type === "image") {
      zoomButton = createButton(documentRef, ui.expandMedia, "experience-media__zoom");
      zoomButton.setAttribute("aria-expanded", "false");
      zoomButton.addEventListener("click", () => {
        const expanded = figure.dataset.expanded === "true";
        figure.dataset.expanded = String(!expanded);
        zoomButton.setAttribute("aria-expanded", String(!expanded));
        zoomButton.textContent = expanded ? ui.expandMedia : ui.collapseMedia;
      });
      figure.appendChild(zoomButton);
    }
    if (asset.caption) appendText(documentRef, figure, "figcaption", "", asset.caption);
    panel.appendChild(figure);
  });
  return panel;
}

export function SelectionPanel({ documentRef, decision, onContinue, finalStage, ui = experienceUiCopy() }) {
  const panel = createElement(documentRef, "section", "experience-panel");
  appendText(documentRef, panel, "span", "experience-panel__label", ui.decisionRecorded);
  appendText(documentRef, panel, "h2", "", decision.action);
  appendText(
    documentRef,
    panel,
    "p",
    "experience-stage__situation",
    ui.selectionRecorded
  );
  const button = createButton(
    documentRef,
    finalStage ? ui.completeExperience : ui.continue,
    "experience-action experience-action--primary"
  );
  button.addEventListener("click", onContinue);
  panel.appendChild(button);
  return panel;
}

export function ProgressIndicator({ documentRef, progress, ui = experienceUiCopy() }) {
  const wrapper = createElement(documentRef, "div", "experience-progress");
  appendText(documentRef, wrapper, "span", "", `${ui.stage} ${progress.currentStage} / ${progress.totalStages}`);
  const track = createElement(documentRef, "div", "experience-progress__track");
  const fill = createElement(documentRef, "span", "experience-progress__fill");
  fill.style.setProperty("--experience-progress", `${(progress.currentStage / progress.totalStages) * 100}%`);
  track.appendChild(fill);
  wrapper.appendChild(track);
  return wrapper;
}

export function CompletionPanel({ documentRef, projection, onRestart, ui = experienceUiCopy(projection.language) }) {
  const panel = createElement(documentRef, "section", "experience-panel");
  appendText(documentRef, panel, "span", "experience-panel__label", ui.experienceComplete);
  appendText(documentRef, panel, "h2", "", projection.completion?.title ?? ui.sessionCompleted);
  appendText(
    documentRef,
    panel,
    "p",
    "experience-stage__situation",
    projection.completion?.summary ?? ui.completedStages(projection.progress.totalStages)
  );
  if (projection.completion?.process) {
    appendList(documentRef, panel, ui.correctProcess, projection.completion.process);
  }
  if (projection.completion?.lesson) {
    appendText(documentRef, panel, "p", "experience-stage__objective", projection.completion.lesson);
  }
  if (projection.completion?.avoided_errors) {
    appendList(documentRef, panel, ui.avoidedErrors, projection.completion.avoided_errors);
  }
  if (projection.completion?.industrial_value) {
    appendList(documentRef, panel, ui.industrialValue, projection.completion.industrial_value);
  }
  if (projection.evaluationResult) {
    const result = projection.evaluationResult;
    const facts = createElement(documentRef, "dl", "experience-facts");
    appendFact(documentRef, facts, ui.decisions, String(result.totalDecisions));
    appendFact(documentRef, facts, ui.firstAttemptCorrect, `${result.firstAttemptCorrect} / ${result.totalDecisions}`);
    appendFact(documentRef, facts, ui.additionalAttempts, String(result.additionalAttempts));
    appendFact(documentRef, facts, ui.result, result.outcome.replaceAll("_", " "));
    panel.appendChild(facts);
  } else {
    appendList(
      documentRef,
      panel,
      ui.decisionsTaken,
      projection.decisionHistory.map(record => record.action)
    );
  }
  if (projection.media.length) {
    panel.appendChild(MediaPanel({ documentRef, media: projection.media, ui }));
  }
  const restart = createButton(documentRef, ui.restartExperience, "experience-action experience-action--primary");
  restart.addEventListener("click", onRestart);
  panel.appendChild(restart);
  return panel;
}

function createIntroduction(documentRef, projection, action, isStart, ui) {
  const panel = createElement(documentRef, "section", "experience-panel experience-introduction");
  appendText(documentRef, panel, "span", "experience-panel__label", isStart ? ui.readyToBegin : ui.incidentBrief);
  const hasCover = !isStart && Boolean(projection.cover);
  const layout = createElement(
    documentRef,
    "div",
    hasCover ? "experience-introduction__layout experience-introduction__layout--with-media" : "experience-introduction__layout"
  );
  const content = createElement(documentRef, "div", "experience-introduction__content");
  const media = createElement(documentRef, "div", "experience-introduction__media");
  if (hasCover) {
    media.appendChild(MediaPanel({ documentRef, media: [projection.cover], ui }));
  }
  appendText(documentRef, content, "h2", "", projection.context.learner_role);
  appendText(documentRef, content, "p", "experience-introduction__context", projection.context.initial_context);

  const facts = createElement(documentRef, "dl", "experience-facts");
  appendFact(documentRef, facts, ui.operationalState, projection.context.operational_state);
  appendFact(documentRef, facts, ui.initiatingEvent, projection.context.initiating_event);
  content.appendChild(facts);
  if (projection.visual?.educational_purpose) {
    appendText(
      documentRef,
      content,
      "p",
      "experience-stage__objective",
      projection.visual.educational_purpose
    );
  }

  const button = createButton(
    documentRef,
    isStart ? ui.startExperience : ui.beginDiagnosis,
    "experience-action experience-action--primary"
  );
  button.addEventListener("click", action);
  content.appendChild(button);
  layout.appendChild(content);
  layout.appendChild(media);
  panel.appendChild(layout);
  return panel;
}


async function loadJson(location, fetchImpl) {
  const response = await fetchImpl(location, { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`Could not load the requested experience (${response.status}).`);
  return response.json();
}

function assertCatalog(catalog) {
  if (!catalog || catalog.version !== 1 || !Array.isArray(catalog.experiences)
    || !Array.isArray(catalog.environments)) {
    throw new Error("The generated Experience Engine catalog is invalid.");
  }
}

function selectArtifactPath(item, requestedLocale) {
  if (!item.locales) return item.path;
  const normalized = typeof requestedLocale === "string"
    ? requestedLocale.toLowerCase().split("-")[0]
    : "";
  const path = item.locales[normalized] ?? item.locales[item.defaultLocale];
  if (!path) throw new Error(`No localized artifact is available for ${item.id}.`);
  return path;
}

function localizeCatalogItem(item, requestedLocale) {
  if (!item || !item.localizedMetadata) return item;
  const normalized = typeof requestedLocale === "string"
    ? requestedLocale.toLowerCase().split("-")[0]
    : "";
  const copy = item.localizedMetadata[normalized]
    ?? item.localizedMetadata[item.defaultLocale];
  return copy ? { ...item, ...copy } : item;
}

function resolveModuleUrl(location, documentRef) {
  return new URL(location, documentRef.baseURI).href;
}

function createElement(documentRef, tagName, className) {
  const element = documentRef.createElement(tagName);
  if (className) element.className = className;
  return element;
}

function appendText(documentRef, parent, tagName, className, text) {
  const element = createElement(documentRef, tagName, className);
  element.textContent = text;
  parent.appendChild(element);
  return element;
}

function createButton(documentRef, text, className) {
  const button = createElement(documentRef, "button", className);
  button.type = "button";
  button.textContent = text;
  return button;
}

function appendFact(documentRef, list, term, description) {
  appendText(documentRef, list, "dt", "", term);
  appendText(documentRef, list, "dd", "", description);
}

function appendList(documentRef, parent, title, items) {
  const section = createElement(documentRef, "section", "");
  appendText(documentRef, section, "h3", "", title);
  const list = createElement(documentRef, "ul", "");
  items.forEach(item => appendText(documentRef, list, "li", "", item));
  section.appendChild(list);
  parent.appendChild(section);
}
