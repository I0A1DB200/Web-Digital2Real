export function createFooter(site, documentRef = document) {
  const element = documentRef.createElement("footer");
  element.className = "site-footer";

  const inner = documentRef.createElement("div");
  inner.className = "site-footer__inner";
  const copyright = documentRef.createElement("span");
  const contact = documentRef.createElement("a");
  const corporateLegal = documentRef.querySelector?.('meta[name="d2r-public-legal"][content="enabled"]');
  const links = corporateLegal ? documentRef.createElement("nav") : null;
  const notice = links ? documentRef.createElement("a") : null;
  const privacy = links ? documentRef.createElement("a") : null;
  if (links) {
    links.className = "site-footer__links";
    links.append(notice, privacy, contact);
  }
  inner.append(copyright, links ?? contact);
  element.append(inner);

  function update({ name, footer }) {
    copyright.textContent = `© ${name} — ${new Date().getFullYear()}`;
    contact.textContent = footer.contactLabel;
    contact.href = `mailto:${footer.contactEmail}`;
    if (links) {
      links.setAttribute("aria-label", footer.legalNav);
      notice.textContent = footer.noticeLabel;
      notice.href = footer.noticePath;
      privacy.textContent = footer.privacyLabel;
      privacy.href = footer.privacyPath;
    }
  }

  update(site);
  return { element, update };
}
