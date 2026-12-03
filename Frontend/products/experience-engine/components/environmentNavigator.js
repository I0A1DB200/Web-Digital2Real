import { renderTheoryBlocks } from "./theoryEditorial.js";
import { environmentUiCopy } from "./experienceLocale.js";
import { chooseEnvironmentPopoverPlacement } from "./environmentPopoverPosition.js";
import { createEnvironmentProgressStore } from "./environmentProgressStore.js";
import { scrollWorkspaceToTop } from "./scrollWorkspace.js";

export function createEnvironmentNavigator({
  documentRef,
  baseUrl,
  locale = documentRef.documentElement?.lang,
  environments,
  experiences,
  onOpenExperience,
  onNavigate = null,
  onOpenTheory = null,
  onTheorySectionCompleted = null,
  progressStore = createEnvironmentProgressStore(),
  windowRef = globalThis.window,
  resizeObserverFactory = defaultResizeObserverFactory
}) {
  const element = documentRef.createElement("div");
  element.className = "environment-navigator";
  const ui = environmentUiCopy(locale);
  const experienceByEditorialId = new Map(
    experiences.filter(experience => experience.enabled !== false
      && !["archived", "disabled"].includes(experience.status))
      .map(experience => [experience.editorialId, experience])
  );
  let selectedEnvironment = null;
  let restoreGeneration = 0;
  let theorySectionIndex = null;
  let stage = null;
  let progressElement = null;
  let hotspotRecords = [];
  let activeRecord = null;
  let activePopover = null;
  let activeConnector = null;
  let resizeObserver = null;
  let catalogProgressRecords = [];
  let activeMenu = null;
  let activeMenuButton = null;
  let activeCatalogSurface = null;
  const unsubscribeProgress = progressStore.subscribe?.(renderProgress);

  function environmentTitle(environment) {
    return localizeEnvironmentPresentation(environment, locale).title;
  }

  function renderCatalog() {
    leaveEnvironment();
    leaveCatalog();
    selectedEnvironment = null;
    theorySectionIndex = null;
    const fragment = createShell(documentRef, locale);
    const list = createElement(documentRef, "div", "environment-catalog");
    environments.forEach(environment => {
      const card = createElement(documentRef, "article", "environment-card");
      const top = createElement(documentRef, "div", "environment-card__topbar");
      const menuButton = createButton(documentRef, ui.environmentMenu(environmentTitle(environment)), "environment-card__menu-button");
      menuButton.setAttribute("aria-label", ui.environmentMenu(environmentTitle(environment)));
      menuButton.setAttribute("aria-haspopup", "menu");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.textContent = "•••";
      menuButton.addEventListener("click", event => {
        event?.stopPropagation?.();
        toggleEnvironmentMenu(environment, card, menuButton);
      });
      top.appendChild(menuButton);
      card.appendChild(top);
      const main = createElement(documentRef, "button", "environment-card__main");
      main.type = "button";
      main.dataset.environmentId = environment.id;
      main.setAttribute("aria-label", `${ui.openEnvironment}: ${environmentTitle(environment)}`);
      const media = createElement(documentRef, "span", "environment-card__media");
      media.dataset.environmentId = environment.id;
      const imageTreatment = environment.presentation?.catalog_image_treatment;
      if (typeof imageTreatment === "string" && imageTreatment.trim()) {
        media.dataset.imageTreatment = imageTreatment;
      }
      const image = createElement(documentRef, "img", "environment-card__image");
      image.src = `${baseUrl}/${environment.background}`;
      image.alt = ui.environmentImage(environmentTitle(environment));
      image.width = environment.width;
      image.height = environment.height;
      media.appendChild(image);
      main.appendChild(media);
      const content = createElement(documentRef, "span", "environment-card__content");
      appendText(documentRef, content, "span", "environment-card__title", environmentTitle(environment));
      appendText(documentRef, content, "span", "environment-card__description", localizeEnvironmentPresentation(environment, locale).description);
      appendText(documentRef, content, "span", "environment-card__count", ui.experienceCount(environment.capacity));
      main.appendChild(content);
      main.addEventListener("click", () => {
        requestView({ environmentId: environment.id });
      });
      card.appendChild(main);
      const progress = createElement(documentRef, "div", "environment-card__progress");
      card.appendChild(progress);
      catalogProgressRecords.push({ environment, progress });
      renderCardProgress(environment, progress);
      list.appendChild(card);
    });
    if (!environments.length) {
      appendText(documentRef, list, "p", "experience-workspace__empty", ui.noEnvironments);
    }
    fragment.appendChild(list);
    element.replaceChildren(fragment);
    documentRef.addEventListener?.("click", handleCatalogOutsideClick);
    documentRef.addEventListener?.("keydown", handleCatalogKeydown);
  }

  function renderEnvironment(environmentId) {
    leaveEnvironment();
    leaveCatalog();
    const environment = environments.find(item => item.id === environmentId);
    if (!environment) throw new Error(`Environment ${environmentId} is not available.`);
    selectedEnvironment = environment;
    theorySectionIndex = null;
    const shell = createElement(documentRef, "div", "experience-workspace__shell");
    const back = createElement(documentRef, "button", "experience-action experience-action--quiet");
    back.type = "button";
    back.textContent = ui.backToEnvironments;
    back.addEventListener("click", () => requestView({}));
    shell.appendChild(back);
    const heading = createElement(documentRef, "header", "environment-view__header");
    const title = createElement(documentRef, "div", "environment-view__title");
    appendText(documentRef, title, "span", "experience-workspace__eyebrow", environment.id);
    appendText(documentRef, title, "h1", "", environmentTitle(environment));
    heading.appendChild(title);
    if (environment.theory && typeof onOpenTheory === "function") {
      const theory = createButton(documentRef, ui.openTheory, "experience-action experience-action--primary");
      theory.addEventListener("click", () => requestView({ environmentId: environment.id, theorySectionIndex: 0 }));
      heading.appendChild(theory);
    }
    shell.appendChild(heading);
    progressElement = createElement(documentRef, "section", "environment-progress");
    heading.appendChild(progressElement);
    renderProgress();

    stage = createElement(documentRef, "div", "environment-stage");
    stage.dataset.environmentId = environment.id;
    stage.style.setProperty("--environment-ratio", `${environment.width} / ${environment.height}`);
    const image = createElement(documentRef, "img", "environment-stage__image");
    image.src = `${baseUrl}/${environment.background}`;
    image.alt = environmentTitle(environment);
    image.addEventListener("load", positionActivePopover);
    stage.appendChild(image);
    hotspotRecords = environment.hotspots.flatMap(hotspot => {
      const experience = experienceByEditorialId.get(hotspot.experienceEditorialId);
      if (!experience) return [];
      const marker = createElement(documentRef, "button", "environment-hotspot");
      marker.type = "button";
      marker.dataset.experienceId = experience.id;
      marker.style.setProperty("--hotspot-x", `${hotspot.x}%`);
      marker.style.setProperty("--hotspot-y", `${hotspot.y}%`);
      marker.setAttribute("aria-label", `${ui.inspect} ${experience.title}`);
      marker.setAttribute("aria-expanded", "false");
      const record = { hotspot, experience, marker };
      marker.addEventListener("click", event => {
        event?.stopPropagation?.();
        if (onNavigate) requestView({ environmentId: environment.id, hotspotId: activeRecord === record ? null : experience.editorialId });
        else togglePopover(record);
      });
      stage.appendChild(marker);
      return [record];
    });
    shell.appendChild(stage);

    element.replaceChildren(shell);
    documentRef.addEventListener?.("click", handleOutsideClick);
    documentRef.addEventListener?.("keydown", handleKeydown);
    windowRef?.addEventListener?.("resize", positionActivePopover);
  }

  function renderTheory(environment, theory, initialSectionIndex = 0) {
    leaveEnvironment();
    const shell = createElement(documentRef, "div", "experience-workspace__shell");
    const back = createButton(documentRef, ui.backToEnvironment, "experience-action experience-action--quiet");
    back.addEventListener("click", () => requestView({ environmentId: environment.id }));
    shell.appendChild(back);
    const language = theory.locale ?? locale;
    const editorial = Boolean(theory.book);
    const header = createElement(documentRef, "header",
      editorial ? "theory-book__cover" : "experience-workspace__catalog-header");
    header.setAttribute("lang", language);
    appendText(documentRef, header, "span", "experience-workspace__eyebrow", `${environment.id} · ${ui.theory}`);
    appendText(documentRef, header, "h1", "", theory.book?.title ?? environmentTitle(environment));
    if (editorial && initialSectionIndex === 0) {
      const cover = createElement(documentRef, "img", "theory-book__image");
      cover.src = `${baseUrl}/${environment.background}`;
      cover.alt = "";
      cover.width = environment.width;
      cover.height = environment.height;
      header.appendChild(cover);
      appendText(documentRef, header, "p", "theory-book__intro", theory.book.introduction);
      const objectives = createElement(documentRef, "ul", "theory-book__objectives");
      for (const text of theory.book.objectives) appendText(documentRef, objectives, "li", "", text);
      header.appendChild(objectives);
    } else if (!editorial) appendText(documentRef, header, "p", "experience-workspace__lede", ui.theoryLede);
    shell.appendChild(header);
    const mediaById = new Map(theory.media.map(item => [item.id, item]));
    const figureIds = theory.sections.flatMap(section =>
      section.blocks?.filter(block => block.type === "figure").map(block => block.id) ?? []);
    const figureNumbers = new Map([...new Set(figureIds)].map((id, index) => [id, index + 1]));
    let sectionIndex = Math.min(initialSectionIndex, theory.sections.length - 1);
    const turnTo = (index, advance = false) => {
      if (advance) onTheorySectionCompleted?.(environment.id, theory.sections[sectionIndex].id);
      const next = index >= theory.sections.length ? { environmentId: environment.id }
        : { environmentId: environment.id, theorySectionIndex: index };
      if (onNavigate) return requestView(next);
      if (next.theorySectionIndex === undefined) renderEnvironment(environment.id);
      else {
        sectionIndex = index;
        renderSection();
      }
      scrollWorkspaceToTop(windowRef, element);
    };
    const content = createElement(documentRef, "div", "");
    shell.appendChild(content);
    const renderSection = () => {
      theorySectionIndex = sectionIndex;
      const section = theory.sections[sectionIndex];
      const panel = createElement(documentRef, editorial ? "article" : "section", editorial
        ? "environment-theory__section theory-book__chapter" : "experience-panel environment-theory__section");
      const sectionContent = createElement(documentRef, "div", "environment-theory__content");
      sectionContent.setAttribute("lang", language);
      if (editorial) {
        const indexLabel = language === "es" ? "Índice de capítulos" : "Chapter contents";
        const index = createElement(documentRef, "details", "theory-book__index");
        index.open = sectionIndex === 0;
        appendText(documentRef, index, "summary", "", indexLabel);
        const chapterList = createElement(documentRef, "ol", "");
        theory.sections.forEach((chapter, position) => {
          const item = createElement(documentRef, "li", "");
          const button = createButton(documentRef, chapter.title, "theory-book__chapter-link");
          if (position === sectionIndex) button.setAttribute("aria-current", "step");
          button.addEventListener("click", () => turnTo(position));
          item.appendChild(button);
          chapterList.appendChild(item);
        });
        index.appendChild(chapterList);
        sectionContent.appendChild(index);
      }
      appendText(documentRef, sectionContent, "span", "experience-panel__label", `${ui.theory} ${sectionIndex + 1} / ${theory.sections.length}`);
      appendText(documentRef, sectionContent, "h2", "", section.title);
      sectionContent.appendChild(renderTheoryBlocks(documentRef, section, mediaById, figureNumbers, baseUrl, language));
      panel.appendChild(sectionContent);
      const actions = createElement(documentRef, "div", "environment-theory__actions");
      if (editorial && sectionIndex > 0) {
        const previous = createButton(documentRef, language === "es" ? "Capítulo anterior" : "Previous chapter",
          "experience-action experience-action--quiet");
        previous.addEventListener("click", () => turnTo(sectionIndex - 1));
        actions.appendChild(previous);
      }
      const next = createButton(documentRef, sectionIndex === theory.sections.length - 1 ? ui.completeTheory : ui.continueTheory, "experience-action experience-action--primary");
      next.addEventListener("click", () => turnTo(sectionIndex + 1, true));
      actions.appendChild(next);
      panel.appendChild(actions);
      content.replaceChildren(panel);
    };
    renderSection();
    element.replaceChildren(shell);
  }

  function togglePopover(record) {
    if (activeRecord === record) {
      dismissPopover();
      return;
    }
    closePopover({ restoreFocus: false });
    activeRecord = record;
    const popoverId = `environment-popover-${selectedEnvironment.id}-${record.experience.editorialId}`;
    record.marker.setAttribute("aria-expanded", "true");
    record.marker.setAttribute("aria-controls", popoverId);

    activeConnector = createElement(documentRef, "span", "environment-popover__connector");
    activeConnector.setAttribute("aria-hidden", "true");
    stage.appendChild(activeConnector);
    activePopover = createElement(documentRef, "section", "environment-popover");
    activePopover.id = popoverId;
    activePopover.setAttribute("role", "dialog");
    activePopover.setAttribute("aria-modal", "false");
    const titleId = `${popoverId}-title`;
    activePopover.setAttribute("aria-labelledby", titleId);
    const title = appendText(documentRef, activePopover, "h2", "", record.experience.title);
    title.id = titleId;
    appendText(documentRef, activePopover, "p", "", record.experience.summary);
    const controls = createElement(documentRef, "div", "environment-popover__actions");
    const start = createButton(documentRef, ui.beginInvestigation, "experience-action experience-action--primary");
    start.addEventListener("click", event => {
      event?.stopPropagation?.();
      if (!onNavigate) closePopover({ restoreFocus: false });
      return onOpenExperience(record.experience.id, selectedEnvironment.id);
    });
    const close = createButton(documentRef, ui.close, "experience-action experience-action--quiet");
    close.setAttribute("aria-label", `${ui.close} ${record.experience.title}`);
    close.addEventListener("click", event => {
      event?.stopPropagation?.();
      dismissPopover();
    });
    controls.appendChild(start);
    controls.appendChild(close);
    activePopover.appendChild(controls);
    activePopover.addEventListener("click", event => event?.stopPropagation?.());
    stage.appendChild(activePopover);
    resizeObserver = resizeObserverFactory(positionActivePopover);
    resizeObserver?.observe?.(stage);
    resizeObserver?.observe?.(activePopover);
    positionActivePopover();
    close.focus?.({ preventScroll: true });
  }

  function positionActivePopover() {
    if (!stage || !activeRecord || !activePopover || !activeConnector) return;
    const viewerRect = stage.getBoundingClientRect?.();
    const markerRect = activeRecord.marker.getBoundingClientRect?.();
    const popoverRect = activePopover.getBoundingClientRect?.();
    if (!viewerRect || !markerRect || !popoverRect || !viewerRect.width || !viewerRect.height
      || !popoverRect.width || !popoverRect.height) return;
    const localRect = rect => ({
      x: rect.left - viewerRect.left,
      y: rect.top - viewerRect.top,
      width: rect.width,
      height: rect.height
    });
    const placement = chooseEnvironmentPopoverPlacement({
      viewer: { x: 0, y: 0, width: viewerRect.width, height: viewerRect.height },
      popover: { width: popoverRect.width, height: popoverRect.height },
      anchor: localRect(markerRect),
      obstacles: hotspotRecords
        .filter(record => record !== activeRecord)
        .map(record => localRect(record.marker.getBoundingClientRect()))
    });
    activePopover.dataset.placement = placement.placement;
    activePopover.style.setProperty("--popover-x", `${placement.x}px`);
    activePopover.style.setProperty("--popover-y", `${placement.y}px`);
    activeConnector.style.setProperty("--connector-x", `${placement.connector.x}px`);
    activeConnector.style.setProperty("--connector-y", `${placement.connector.y}px`);
    activeConnector.style.setProperty("--connector-length", `${placement.connector.length}px`);
    activeConnector.style.setProperty("--connector-angle", `${placement.connector.angle}deg`);
  }

  function dismissPopover() {
    if (onNavigate) requestView({ environmentId: selectedEnvironment.id });
    else closePopover({ restoreFocus: true });
  }

  function closePopover({ restoreFocus }) {
    if (!activeRecord) return;
    const marker = activeRecord.marker;
    resizeObserver?.disconnect?.();
    resizeObserver = null;
    activePopover?.remove?.();
    activeConnector?.remove?.();
    marker.setAttribute("aria-expanded", "false");
    marker.removeAttribute?.("aria-controls");
    activeRecord = null;
    activePopover = null;
    activeConnector = null;
    if (restoreFocus) marker.focus?.({ preventScroll: true });
  }

  function handleOutsideClick(event) {
    if (!activeRecord || element.isConnected === false || event?.target?.closest?.(".topbar")) return;
    const target = event?.target;
    if (activeRecord.marker.contains?.(target) || activePopover?.contains?.(target)) return;
    dismissPopover();
  }

  function handleKeydown(event) {
    if (event?.key !== "Escape" || !activeRecord) return;
    event.preventDefault?.();
    dismissPopover();
  }

  function renderProgress() {
    catalogProgressRecords.forEach(record => renderCardProgress(record.environment, record.progress));
    if (!selectedEnvironment || !progressElement) return;
    const available = [...new Set(selectedEnvironment.hotspots
      .map(item => experienceByEditorialId.get(item.experienceEditorialId))
      .filter(Boolean))];
    if (selectedEnvironment.contractVersion === "2.0.0") {
      const progress = progressStore.getEnvironmentProgress(selectedEnvironment.id);
      const heading = createElement(documentRef, "div", "environment-progress__heading");
      appendText(documentRef, heading, "span", "", ui.environmentProgress);
      const summary = createElement(documentRef, "p", "environment-progress__summary");
      summary.textContent = `${ui.theory} ${progress.theory.completedSections} / ${progress.theory.totalSections} · ${ui.experiencesCompleted} ${progress.experiences.completed} / ${progress.experiences.total} · ${ui.experiencesMastered} ${progress.experiences.mastered} / ${progress.experiences.total}`;
      progressElement.replaceChildren(heading, summary);
      return;
    }
    const completed = available.filter(item => progressStore.isCompleted(item.id)).length;
    const total = available.length;
    const percentage = total ? Math.min(100, Math.max(0, completed / total * 100)) : 0;
    const heading = createElement(documentRef, "div", "environment-progress__heading");
    appendText(documentRef, heading, "span", "", ui.environmentProgress);
    appendText(documentRef, heading, "strong", "", `${completed} / ${total}`);
    const track = createElement(documentRef, "div", "environment-progress__track");
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", String(total));
    track.setAttribute("aria-valuenow", String(completed));
    track.setAttribute("aria-label", `${selectedEnvironment.id} ${environmentTitle(selectedEnvironment)}: ${ui.environmentProgress}`);
    track.setAttribute("aria-valuetext", ui.completedValue(completed, total));
    const fill = createElement(documentRef, "span", "environment-progress__fill");
    fill.style.setProperty("--environment-progress", `${percentage}%`);
    fill.dataset.empty = String(percentage === 0);
    track.appendChild(fill);
    const summary = createElement(documentRef, "p", "environment-progress__summary");
    summary.textContent = ui.completedSummary(completed);
    progressElement.replaceChildren(heading, track, summary);
  }

  function completeExperience(experienceId) {
    progressStore.complete(experienceId);
    renderProgress();
  }

  function leaveEnvironment() {
    closePopover({ restoreFocus: false });
    resizeObserver?.disconnect?.();
    resizeObserver = null;
    documentRef.removeEventListener?.("click", handleOutsideClick);
    documentRef.removeEventListener?.("keydown", handleKeydown);
    windowRef?.removeEventListener?.("resize", positionActivePopover);
    stage = null;
    progressElement = null;
    hotspotRecords = [];
  }

  function renderCardProgress(environment, target) {
    const capacity = environment.capacity;
    const available = [...new Set(environment.hotspots
      .map(item => experienceByEditorialId.get(item.experienceEditorialId))
      .filter(Boolean))];
    const completed = environment.contractVersion === "2.0.0"
      ? progressStore.getEnvironmentProgress(environment.id).experiences.completed
      : available.filter(item => progressStore.isCompleted(item.id)).length;
    const bounded = Math.min(capacity, completed);
    const heading = createElement(documentRef, "div", "environment-card__progress-heading");
    appendText(documentRef, heading, "span", "", bounded === capacity ? ui.completed : ui.progress);
    appendText(documentRef, heading, "strong", "", `${bounded} / ${capacity}`);
    const segments = createElement(documentRef, "span", "environment-card__segments");
    segments.setAttribute("role", "progressbar");
    segments.setAttribute("aria-valuemin", "0");
    segments.setAttribute("aria-valuemax", String(capacity));
    segments.setAttribute("aria-valuenow", String(bounded));
    segments.setAttribute("aria-valuetext", ui.completedValue(bounded, capacity));
    for (let index = 0; index < capacity; index += 1) {
      const segment = createElement(documentRef, "span", "environment-card__segment");
      segment.dataset.complete = String(index < bounded);
      segment.setAttribute("aria-hidden", "true");
      segments.appendChild(segment);
    }
    target.replaceChildren(heading, segments);
    target.dataset.complete = String(bounded === capacity);
  }

  function toggleEnvironmentMenu(environment, card, button) {
    if (activeMenuButton === button) { closeEnvironmentMenu({ restoreFocus: true }); return; }
    closeEnvironmentMenu({ restoreFocus: false });
    const menu = createElement(documentRef, "div", "environment-card__menu");
    menu.setAttribute("role", "menu");
    const menuId = `environment-menu-${environment.id}`;
    menu.id = menuId;
    button.setAttribute("aria-controls", menuId);
    button.setAttribute("aria-expanded", "true");
    const skills = createButton(documentRef, ui.knowledgeSkills, "environment-card__menu-item");
    skills.setAttribute("role", "menuitem");
    skills.addEventListener("click", event => { event?.stopPropagation?.(); closeEnvironmentMenu({ restoreFocus: false }); openCatalogSurface(environment, "skills", button); });
    const certificate = createButton(documentRef, ui.certificatePreview, "environment-card__menu-item");
    certificate.setAttribute("role", "menuitem");
    certificate.addEventListener("click", event => { event?.stopPropagation?.(); closeEnvironmentMenu({ restoreFocus: false }); openCatalogSurface(environment, "certificate", button); });
    menu.appendChild(skills); menu.appendChild(certificate); card.appendChild(menu);
    activeMenu = menu; activeMenuButton = button; skills.focus?.();
  }

  function closeEnvironmentMenu({ restoreFocus }) {
    if (!activeMenuButton) return;
    const button = activeMenuButton;
    activeMenu?.remove?.();
    button.setAttribute("aria-expanded", "false");
    button.removeAttribute?.("aria-controls");
    activeMenu = null; activeMenuButton = null;
    if (restoreFocus) button.focus?.();
  }

  function openCatalogSurface(environment, kind, returnFocus) {
    closeCatalogSurface({ restoreFocus: false });
    const presentation = localizeEnvironmentPresentation(environment, locale);
    const backdrop = createElement(documentRef, "div", "environment-catalog-surface");
    const panel = createElement(documentRef, "section", "environment-catalog-surface__panel");
    panel.setAttribute("role", "dialog"); panel.setAttribute("aria-modal", "true");
    const titleId = `environment-${kind}-${environment.id}`;
    panel.setAttribute("aria-labelledby", titleId);
    appendText(documentRef, panel, "span", "experience-workspace__eyebrow", environment.id);
    const title = appendText(documentRef, panel, "h2", "", kind === "skills" ? ui.knowledgeSkills : ui.certificatePreview);
    title.id = titleId;
    if (kind === "skills") {
      appendText(documentRef, panel, "p", "environment-catalog-surface__lede", presentation.description);
      const list = createElement(documentRef, "ul", "environment-skills");
      presentation.skills.forEach(skill => appendText(documentRef, list, "li", "", skill));
      panel.appendChild(list);
    } else {
      const progress = getCardProgress(environment);
      appendText(documentRef, panel, "p", "environment-achievement__brand", "Digital2Real");
      appendText(documentRef, panel, "h3", "", environmentTitle(environment));
      appendText(documentRef, panel, "p", "environment-achievement__score", `${progress.completed} / ${environment.capacity}`);
      appendText(documentRef, panel, "p", "", ui.engineeringExperiencesCompleted);
      appendText(documentRef, panel, "p", "environment-achievement__label", progress.completed === environment.capacity ? ui.achievementEarned : ui.achievementPreviewNotice);
    }
    const close = createButton(documentRef, ui.close, "experience-action experience-action--quiet");
    close.addEventListener("click", event => { event?.stopPropagation?.(); closeCatalogSurface({ restoreFocus: true }); });
    panel.appendChild(close); panel.addEventListener("click", event => event?.stopPropagation?.());
    backdrop.appendChild(panel); backdrop.addEventListener("click", () => closeCatalogSurface({ restoreFocus: true }));
    element.appendChild(backdrop); activeCatalogSurface = { backdrop, returnFocus }; close.focus?.({ preventScroll: true });
  }

  function getCardProgress(environment) {
    const available = [...new Set(environment.hotspots.map(item => experienceByEditorialId.get(item.experienceEditorialId)).filter(Boolean))];
    const completed = environment.contractVersion === "2.0.0"
      ? progressStore.getEnvironmentProgress(environment.id).experiences.completed
      : available.filter(item => progressStore.isCompleted(item.id)).length;
    return { completed: Math.min(environment.capacity, completed) };
  }

  function closeCatalogSurface({ restoreFocus }) {
    if (!activeCatalogSurface) return;
    const { backdrop, returnFocus } = activeCatalogSurface;
    backdrop.remove?.(); activeCatalogSurface = null;
    if (restoreFocus) returnFocus?.focus?.({ preventScroll: true });
  }

  function handleCatalogOutsideClick(event) {
    if (activeMenu && !activeMenu.contains?.(event?.target) && !activeMenuButton?.contains?.(event?.target)) closeEnvironmentMenu({ restoreFocus: true });
  }

  function handleCatalogKeydown(event) {
    if (event?.key !== "Escape") return;
    if (activeCatalogSurface) { event.preventDefault?.(); closeCatalogSurface({ restoreFocus: true }); }
    else if (activeMenu) { event.preventDefault?.(); closeEnvironmentMenu({ restoreFocus: true }); }
  }

  function leaveCatalog() {
    closeEnvironmentMenu({ restoreFocus: false }); closeCatalogSurface({ restoreFocus: false });
    documentRef.removeEventListener?.("click", handleCatalogOutsideClick);
    documentRef.removeEventListener?.("keydown", handleCatalogKeydown);
    catalogProgressRecords = [];
  }

  function getViewState() {
    return { environmentId: selectedEnvironment?.id ?? null, theorySectionIndex,
      hotspotId: activeRecord?.experience.editorialId ?? null };
  }

  function requestView(view) {
    if (onNavigate) return onNavigate(view);
    if (!Number.isInteger(view.theorySectionIndex)) {
      if (view.environmentId) renderEnvironment(view.environmentId);
      else renderCatalog();
      scrollWorkspaceToTop(windowRef, element);
      return;
    }
    return restoreView(view).then(() => scrollWorkspaceToTop(windowRef, element));
  }

  async function restoreView(view) {
    const generation = ++restoreGeneration;
    if (!view?.environmentId) { renderCatalog(); return; }
    const environment = environments.find(item => item.id === view.environmentId);
    // Load before altering the displayed view, so failure preserves navigation.
    const theory = Number.isInteger(view.theorySectionIndex) && environment?.theory
      ? await onOpenTheory(environment) : null;
    if (generation !== restoreGeneration) return;
    renderEnvironment(view.environmentId);
    if (theory) renderTheory(environment, theory, view.theorySectionIndex);
    else if (view.hotspotId) {
      const record = hotspotRecords.find(item => item.experience.editorialId === view.hotspotId);
      if (record) togglePopover(record);
    }
  }

  function restore() {
    if (selectedEnvironment) renderEnvironment(selectedEnvironment.id);
    else renderCatalog();
  }

  function destroy() {
    unsubscribeProgress?.();
    leaveEnvironment();
    leaveCatalog();
    selectedEnvironment = null;
    theorySectionIndex = null;
    element.replaceChildren();
  }

  renderCatalog();
  return Object.freeze({
    element,
    renderCatalog,
    renderEnvironment,
    restore,
    getViewState,
    restoreView,
    completeExperience,
    refreshProgress: renderProgress,
    destroy
  });
}

function createShell(documentRef, locale) {
  const ui = environmentUiCopy(locale);
  const shell = createElement(documentRef, "div", "experience-workspace__shell");
  const header = createElement(documentRef, "header", "experience-workspace__catalog-header");
  appendText(documentRef, header, "span", "experience-workspace__eyebrow", ui.experienceLab);
  appendText(documentRef, header, "h1", "", ui.catalogTitle);
  appendText(
    documentRef,
    header,
    "p",
    "experience-workspace__lede",
    ui.catalogLede
  );
  shell.appendChild(header);
  return shell;
}

function localizeEnvironmentPresentation(environment, locale) {
  const language = typeof locale === "string" ? locale.toLowerCase().split("-")[0] : "en";
  const presentation = environment.presentation ?? {};
  const selected = language;
  return {
    title: presentation.title?.[selected]
      ?? presentation.title?.en
      ?? presentation.title?.es
      ?? environment.title,
    description: presentation.description?.[selected]
      ?? presentation.description?.en
      ?? presentation.description?.es
      ?? environment.title,
    skills: presentation.skills?.[selected]
      ?? presentation.skills?.en
      ?? presentation.skills?.es
      ?? []
  };
}


function defaultResizeObserverFactory(callback) {
  return typeof globalThis.ResizeObserver === "function"
    ? new globalThis.ResizeObserver(callback)
    : null;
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
