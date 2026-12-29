// Editorial-only images for the home cards; environment maps remain unchanged.
const HOME_COVERS = Object.freeze({
  "ENV-001": "assets/images/home-covers/env-001.webp",
  "ENV-002": "assets/images/home-covers/env-002.webp",
  "ENV-003": "assets/images/home-covers/env-003.webp",
  "ENV-004": "assets/images/home-covers/env-004.webp"
});

export function createHomeDiscovery({ locale, simulators, openEnvironment, openSimulator }) {
  const root = document.createElement('div');
  root.className = 'home-discovery';
  let environments = [];
  let currentLocale = locale;
  let currentSimulators = simulators;

  function node(tag, className, value) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value) element.textContent = value;
    return element;
  }
  function section(title, subtitle) {
    const element = node('section', 'home-discovery__section');
    const heading = node('h2', 'home-discovery__heading', title);
    element.append(heading);
    if (subtitle) element.append(node('p', 'home-discovery__subtitle', subtitle));
    return element;
  }
  function card(title, description, image, alt, eyebrow, activate) {
    const button = node('button', 'home-discovery__card');
    button.type = 'button';
    const img = document.createElement('img');
    img.src = image;
    img.alt = alt || '';
    img.loading = 'lazy';
    img.decoding = 'async';
    const content = node('span', 'home-discovery__content');
    content.append(node('span', 'home-discovery__eyebrow', eyebrow), node('strong', 'home-discovery__title', title));
    if (description) content.append(node('span', 'home-discovery__description', description));
    button.append(img, content);
    button.addEventListener('click', () => activate(button));
    return button;
  }
  function render() {
    const es = currentLocale === 'es';
    const lab = section('EXPERIENCE LAB', es ? 'Aprende haciendo' : 'Learn by doing');
    const wrap = node('div', 'home-discovery__carousel');
    const track = node('div', 'home-discovery__track');
    track.setAttribute('aria-label', es ? 'Experiencias disponibles' : 'Available experiences');
    track.tabIndex = 0;
    environments.forEach(env => {
      const presentation = env.presentation ?? {};
      const title = presentation.title?.[currentLocale] ?? presentation.title?.en ?? presentation.title?.es ?? env.title;
      const description = presentation.description?.[currentLocale] ?? presentation.description?.en ?? presentation.description?.es ?? '';
      const image = HOME_COVERS[env.id] ?? `./generated/experience-engine/${env.background}`;
      const imageAlt = HOME_COVERS[env.id] ? `${es ? 'Ilustración editorial de' : 'Editorial illustration of'} ${title}` : title;
      track.append(card(title, description, image, imageAlt, env.id, () => openEnvironment(env.id)));
    });
    const controls = node('div', 'home-discovery__controls');
    for (const [label, direction, glyph] of [[es ? 'Anterior' : 'Previous', -1, '←'], [es ? 'Siguiente' : 'Next', 1, '→']]) {
      const control = node('button', 'home-discovery__control', glyph);
      control.type = 'button';
      control.setAttribute('aria-label', `${label} Experience Lab`);
      control.addEventListener('click', () => track.scrollBy({ left: direction * (track.querySelector('.home-discovery__card')?.offsetWidth ?? track.clientWidth) + direction * 16, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }));
      controls.append(control);
    }
    wrap.append(track, controls);
    lab.append(wrap);
    if (!environments.length) {
      const fallback = node('button', 'home-discovery__fallback', es ? 'Abrir Experience Lab' : 'Open Experience Lab');
      fallback.type = 'button';
      fallback.addEventListener('click', () => openEnvironment(null));
      lab.append(fallback);
      wrap.hidden = true;
    }
    const sims = section(es ? 'SIMULACIONES 3D' : '3D SIMULATIONS');
    const simulatorCarousel = node('div', 'home-discovery__carousel');
    const grid = node('div', 'home-discovery__simulators');
    grid.tabIndex = 0;
    grid.setAttribute('aria-label', es ? 'Simulaciones 3D disponibles' : 'Available 3D simulations');
    currentSimulators.forEach(sim => grid.append(card(sim.title, sim.projectNote, sim.cover, sim.imageAlt, sim.eyebrow, button => openSimulator(sim, button))));
    const simulatorControls = node('div', 'home-discovery__controls');
    for (const [label, direction, glyph] of [[es ? 'Anterior' : 'Previous', -1, '←'], [es ? 'Siguiente' : 'Next', 1, '→']]) {
      const control = node('button', 'home-discovery__control', glyph);
      control.type = 'button';
      control.setAttribute('aria-label', `${label} ${es ? 'simulación 3D' : '3D simulation'}`);
      control.addEventListener('click', () => grid.scrollTo({ left: direction > 0 ? grid.scrollWidth : 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }));
      simulatorControls.append(control);
    }
    simulatorCarousel.append(grid, simulatorControls);
    sims.append(simulatorCarousel);
    root.replaceChildren(lab, sims);
  }
  render();
  fetch('./generated/experience-engine/catalog.json', { headers: { Accept: 'application/json' } })
    .then(response => { if (!response.ok) throw new Error('Experience catalogue unavailable'); return response.json(); })
    .then(catalog => { if (Array.isArray(catalog.environments)) { environments = catalog.environments; render(); } })
    .catch(() => {});
  return { element: root, update(nextLocale, nextSimulators) { currentLocale = nextLocale; currentSimulators = nextSimulators; render(); } };
}
