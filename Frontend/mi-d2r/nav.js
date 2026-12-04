// Loaded only by the explicit staging build. The publication build never includes this module.
function install() {
  const nav = document.querySelector('#main-navigation');
  if (!nav) return false;
  const link = document.createElement('a');
  link.href = new URL('./', import.meta.url).href;
  link.className = 'topbar__link topbar__link--icon topbar__account';
  const image = document.createElement('img');
  image.className = 'topbar__icon';
  image.alt = '';
  image.src = new URL('./account.svg', import.meta.url).href;
  const label = () => {
    const name = document.documentElement.lang === 'es' ? 'Mi D2R' : 'My D2R';
    link.setAttribute('aria-label', name);
    link.title = name;
  };
  label();
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  link.append(image);
  nav.append(link);
  nav.dataset.accountNav = '';
  nav.style.setProperty('--nav-item-count', '4');
  return true;
}
if (!install()) {
  const observer = new MutationObserver(() => { if (install()) observer.disconnect(); });
  observer.observe(document.querySelector('#app'), { childList: true });
}
