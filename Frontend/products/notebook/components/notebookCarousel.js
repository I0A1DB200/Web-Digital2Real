import { notebookUi } from "../../../data/notebookUi.js?v=notebook-editorial-1";
import { createNotebookCard } from "./notebookCard.js?v=d2r-identity-1";

const ALL_CATEGORIES = "__all__";
const CATEGORY_MENU_ID = "notebook-carousel-category-menu";
const SWIPE_THRESHOLD = 48;
const VISIBLE_RADIUS = 2;

export function createNotebookCarousel(articles, onOpen, {
  documentRef = globalThis.document,
  cardFactory = createNotebookCard,
  showRecent = true
} = {}) {
  if (!Array.isArray(articles)) {
    throw new TypeError("Notebook carousel requires an article array.");
  }
  if (typeof onOpen !== "function") {
    throw new TypeError("Notebook carousel requires an article opening callback.");
  }
  if (!documentRef || typeof documentRef.createElement !== "function") {
    throw new TypeError("Notebook carousel requires a document.");
  }

  let source = [...articles];
  let categories = deriveCategories(source);
  let copy = notebookUi(source[0]?.locale);
  let activeCategory = ALL_CATEGORIES;
  let activeIndex = 0;
  let menuExpanded = false;
  let pointerStart = null;
  let suppressClickUntil = 0;

  const element = documentRef.createElement("section");
  element.className = "notebook-carousel";
  element.setAttribute("role", "region");
  element.setAttribute("aria-label", "Engineering Notes carousel");

  const filters = documentRef.createElement("div");
  filters.className = "notebook-carousel__filters";
  filters.setAttribute("aria-label", "Filter Engineering Notes by category");

  const responsiveFilters = documentRef.createElement("div");
  responsiveFilters.className = "notebook-carousel__responsive-filters";

  const filterToggle = documentRef.createElement("button");
  filterToggle.type = "button";
  filterToggle.className = "notebook-carousel__filter-toggle";
  filterToggle.textContent = "☰";
  filterToggle.setAttribute("aria-label", "Choose Engineering Notes category");
  filterToggle.setAttribute("aria-controls", CATEGORY_MENU_ID);

  const filterMenu = documentRef.createElement("div");
  filterMenu.id = CATEGORY_MENU_ID;
  filterMenu.className = "notebook-carousel__filter-menu";
  filterMenu.setAttribute("aria-label", "Filter Engineering Notes by category");
  responsiveFilters.append(filterToggle, filterMenu);

  const viewport = documentRef.createElement("div");
  viewport.className = "notebook-carousel__viewport";

  const track = documentRef.createElement("div");
  track.className = "notebook-carousel__track";
  track.setAttribute("aria-live", "off");
  viewport.appendChild(track);

  const controls = documentRef.createElement("div");
  controls.className = "notebook-carousel__controls";
  const previous = createControl(documentRef, "Previous Engineering Note", "←");
  previous.classList.add("notebook-carousel__control--previous");
  const position = documentRef.createElement("p");
  position.className = "notebook-carousel__position";
  position.setAttribute("role", "status");
  position.setAttribute("aria-live", "polite");
  position.setAttribute("aria-atomic", "true");
  const next = createControl(documentRef, "Next Engineering Note", "→");
  next.classList.add("notebook-carousel__control--next");
  const recent = documentRef.createElement("section");
  recent.className = "notebook-carousel__recent";
  const recentHeading = documentRef.createElement("h2");
  recentHeading.className = "notebook-carousel__recent-heading";
  const recentList = documentRef.createElement("ul");
  recentList.className = "notebook-carousel__recent-list";
  recent.append(recentHeading, recentList);
  viewport.append(previous, next);
  controls.appendChild(position);
  element.append(viewport, controls, filters, responsiveFilters);
  if (showRecent) element.append(recent);

  function filteredArticles() {
    if (activeCategory === ALL_CATEGORIES) return source;
    return source.filter(article => normalizedCategories(article).includes(activeCategory));
  }

  function move(delta) {
    const collection = filteredArticles();
    if (collection.length < 2) return;
    activeIndex = modulo(activeIndex + delta, collection.length);
    renderCollection();
  }

  function selectCategory(category) {
    activeCategory = category;
    activeIndex = 0;
    setMenuExpanded(false);
    renderFilters();
    renderCollection();
    renderRecent();
  }

  function renderRecent() {
    if (!showRecent) return;
    recentHeading.textContent = copy.latest;
    recentList.replaceChildren();
    const articles = filteredArticles().map((article, index) => ({ article, index }));
    articles.sort((a, b) => {
      const date = value => /^\d{4}-\d{2}-\d{2}$/u.test(value) ? value : "";
      const left = date(a.article.published);
      const right = date(b.article.published);
      return right.localeCompare(left) || a.index - b.index;
    });
    articles.slice(0, 5).forEach(({ article }) => {
      const item = documentRef.createElement("li");
      const button = documentRef.createElement("button");
      button.type = "button";
      button.className = "notebook-carousel__recent-link";
      button.textContent = article.title;
      button.setAttribute("aria-label", `${copy.read} ${article.title}`);
      button.addEventListener("click", () => onOpen(article, button));
      item.appendChild(button);
      recentList.appendChild(item);
    });
    recent.hidden = articles.length === 0;
  }

  function renderFilters() {
    filters.replaceChildren();
    filterMenu.replaceChildren();
    categoryEntries(categories, copy).forEach(([value, label]) => {
      filters.appendChild(createFilterButton(documentRef, value, label, activeCategory, selectCategory));
      filterMenu.appendChild(createFilterButton(
        documentRef,
        value,
        label,
        activeCategory,
        selectCategory,
        "notebook-carousel__filter-menu-option"
      ));
    });
    setMenuExpanded(menuExpanded);
  }

  function setMenuExpanded(expanded) {
    menuExpanded = Boolean(expanded);
    filterToggle.setAttribute("aria-expanded", String(menuExpanded));
    filterMenu.hidden = !menuExpanded;
  }

  function renderCollection() {
    const collection = filteredArticles();
    track.replaceChildren();

    if (collection.length === 0) {
      const empty = documentRef.createElement("p");
      empty.className = "notebook-carousel__empty";
      empty.textContent = copy.empty;
      track.appendChild(empty);
      previous.disabled = true;
      next.disabled = true;
      renderPosition(0);
      return;
    }

    activeIndex = modulo(activeIndex, collection.length);

    for (const relativePosition of visiblePositions(collection.length)) {
      const index = modulo(activeIndex + relativePosition, collection.length);
      const article = collection[index];
      const card = cardFactory(article, (selectedArticle, opener) => {
        if (index === activeIndex) {
          onOpen(selectedArticle, opener);
          return;
        }
        activeIndex = index;
        renderCollection();
      });
      card.classList.remove("reveal", "is-visible");
      card.classList.add("notebook-carousel__card");
      card.setAttribute("data-position", String(relativePosition));
      card.setAttribute("aria-setsize", String(collection.length));
      card.setAttribute("aria-posinset", String(index + 1));
      if (relativePosition === 0) {
        card.setAttribute("aria-current", "true");
      } else {
        card.removeAttribute("aria-current");
      }
      track.appendChild(card);
    }

    previous.disabled = collection.length < 2;
    next.disabled = collection.length < 2;
    renderPosition(collection.length);
  }

  function renderPosition(collectionLength) {
    const label = documentRef.createElement("span");
    label.className = "notebook-carousel__position-label";
    label.textContent = collectionLength === 0 ? copy.empty : filteredArticles()[activeIndex].title;

    const segments = documentRef.createElement("span");
    segments.className = "notebook-carousel__segments";
    segments.setAttribute("aria-hidden", "true");
    const visualSegmentCount = collectionLength === 0 ? 0 : 5;
    for (let index = 0; index < visualSegmentCount; index += 1) {
      const segment = documentRef.createElement("span");
      segment.className = "notebook-carousel__segment";
      if (index === 2) segment.classList.add("is-active");
      segments.appendChild(segment);
    }
    position.replaceChildren(label, segments);
  }

  function render() {
    element.lang = source[0]?.locale ?? "en";
    element.setAttribute("aria-label", copy.carousel);
    filters.setAttribute("aria-label", copy.filter);
    filterMenu.setAttribute("aria-label", copy.filter);
    filterToggle.setAttribute("aria-label", copy.choose);
    previous.setAttribute("aria-label", copy.previous);
    next.setAttribute("aria-label", copy.next);
    renderFilters();
    renderCollection();
    renderRecent();
  }

  function handleKeydown(event) {
    if (event.key === "Escape" && menuExpanded) {
      event.preventDefault();
      setMenuExpanded(false);
      if (typeof filterToggle.focus === "function") filterToggle.focus();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      move(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      move(1);
    }
  }

  // Keep the existing accessible controls. A horizontal touch drag follows the
  // finger; vertical scrolling, taps and keyboard activation retain their meaning.
  const now = event => Number.isFinite(event.timeStamp) ? event.timeStamp : 0;
  function setDrag(x, settle = false) {
    if (settle) track.setAttribute("data-settling", "true");
    else track.removeAttribute("data-settling");
    track.style?.setProperty("--d2r-drag-x", `${x}px`);
  }

  function handlePointerDown(event) {
    if (event.pointerType === "mouse" || event.isPrimary === false || pointerStart) return;
    if (event.target?.closest?.(".notebook-carousel__control")) return;
    suppressClickUntil = 0;
    setDrag(0);
    pointerStart = { id: event.pointerId, x: event.clientX, y: event.clientY,
      lastX: event.clientX, lastTime: now(event), velocity: 0, horizontal: false };
  }

  function handlePointerMove(event) {
    const p = pointerStart;
    if (!p || p.id !== event.pointerId) return;
    const dx = event.clientX - p.x;
    const dy = event.clientY - p.y;
    if (!p.horizontal) {
      if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
        pointerStart = null;
        return;
      }
      if (Math.abs(dx) < 8 || Math.abs(dx) <= Math.abs(dy)) return;
      p.horizontal = true;
      viewport.setPointerCapture?.(event.pointerId);
    }
    const dt = now(event) - p.lastTime;
    if (dt > 0) p.velocity = (event.clientX - p.lastX) / dt;
    p.lastX = event.clientX;
    p.lastTime = now(event);
    const limit = Math.max(100, (viewport.clientWidth || 320) * 0.7);
    setDrag(Math.max(-limit, Math.min(limit, dx)));
  }

  function handlePointerUp(event) {
    const p = pointerStart;
    if (!p || event.pointerType === "mouse" || p.id !== event.pointerId) return;
    const horizontal = event.clientX - p.x;
    const vertical = event.clientY - p.y;
    pointerStart = null;
    const isSwipe = p.horizontal || (Math.abs(horizontal) >= SWIPE_THRESHOLD && Math.abs(horizontal) > Math.abs(vertical));
    // Short, deliberate flicks can complete a swipe. A last-moment reversal
    // matters, and a stationary pause does not inherit stale velocity.
    const velocity = now(event) - p.lastTime <= 90 ? p.velocity : 0;
    const projected = horizontal + Math.max(-65, Math.min(65, velocity * 75));
    if (isSwipe) suppressClickUntil = now(event) + 350;
    if (isSwipe && Math.abs(projected) >= SWIPE_THRESHOLD) {
      setDrag(0);
      move(projected < 0 ? 1 : -1);
    } else {
      setDrag(0, p.horizontal);
    }
  }

  function handlePointerCancel() {
    pointerStart = null;
    setDrag(0, true);
  }

  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  filterToggle.addEventListener("click", () => setMenuExpanded(!menuExpanded));
  element.addEventListener("keydown", handleKeydown);
  viewport.addEventListener("pointerdown", handlePointerDown);
  viewport.addEventListener("pointermove", handlePointerMove);
  viewport.addEventListener("pointerup", handlePointerUp);
  viewport.addEventListener("pointercancel", handlePointerCancel);
  viewport.addEventListener("lostpointercapture", event => {
    if (event.target === viewport && pointerStart?.horizontal) handlePointerCancel();
  });
  viewport.addEventListener("click", event => {
    // A drag is not an article activation; keyboard clicks (detail 0) still work.
    if (suppressClickUntil && event.detail !== 0 && now(event) <= suppressClickUntil) {
      suppressClickUntil = 0;
      event.preventDefault();
      event.stopImmediatePropagation?.();
    }
  }, true);
  render();

  return Object.freeze({
    element,
    updateArticles(nextArticles) {
      const activeId = filteredArticles()[activeIndex]?.id;
      const owner = source.find(article => article.categories?.includes(activeCategory));
      const categoryIndex = owner?.categories.indexOf(activeCategory);
      source = [...nextArticles];
      categories = deriveCategories(source);
      copy = notebookUi(source[0]?.locale);
      activeCategory = owner ? source.find(article => article.id === owner.id)?.categories?.[categoryIndex] ?? ALL_CATEGORIES : ALL_CATEGORIES;
      activeIndex = Math.max(0, filteredArticles().findIndex(article => article.id === activeId));
      render();
    },
    getState: () => Object.freeze({
      activeCategory: activeCategory === ALL_CATEGORIES ? "All" : activeCategory,
      activeIndex,
      categories: Object.freeze([...categories]),
      filteredCount: filteredArticles().length
    })
  });
}

export function deriveNotebookCategories(articles) {
  if (!Array.isArray(articles)) return Object.freeze([]);
  return Object.freeze(deriveCategories(articles));
}

function deriveCategories(articles) {
  const unique = new Set();
  articles.forEach(article => normalizedCategories(article).forEach(category => unique.add(category)));
  return [...unique];
}

function normalizedCategories(article) {
  if (!Array.isArray(article?.categories)) return [];
  return article.categories
    .filter(category => typeof category === "string" && category.trim())
    .map(category => category.trim());
}

function createControl(documentRef, label, text) {
  const button = documentRef.createElement("button");
  button.type = "button";
  button.className = "notebook-carousel__control";
  button.setAttribute("aria-label", label);
  button.textContent = text;
  return button;
}

function categoryEntries(categories, copy) {
  return [[ALL_CATEGORIES, copy.all], ...categories.map(category => [category, category])];
}

function createFilterButton(
  documentRef,
  value,
  label,
  activeCategory,
  onSelect,
  className = "notebook-carousel__filter"
) {
  const button = documentRef.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.setAttribute("aria-pressed", String(value === activeCategory));
  button.addEventListener("click", () => onSelect(value));
  return button;
}

function visiblePositions(collectionLength) {
  if (collectionLength <= 0) return [];
  if (collectionLength === 1) return [0];
  if (collectionLength === 2) return [0, 1];
  if (collectionLength === 3) return [-1, 0, 1];
  if (collectionLength === 4) return [-1, 0, 1, 2];
  return Array.from({ length: (VISIBLE_RADIUS * 2) + 1 }, (_, index) => index - VISIBLE_RADIUS);
}

function modulo(value, divisor) {
  return ((value % divisor) + divisor) % divisor;
}

