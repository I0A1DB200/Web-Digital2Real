import assert from "node:assert/strict";
import test from "node:test";

import { createNavbar, updateNavigationLabel } from "../navbar.js";

class ClassList {
  constructor(element) {
    this.element = element;
    this.values = new Set();
  }
  add(...values) { values.forEach(value => this.values.add(value)); this.sync(); }
  remove(...values) { values.forEach(value => this.values.delete(value)); this.sync(); }
  toggle(value, force) {
    const enabled = force ?? !this.values.has(value);
    enabled ? this.values.add(value) : this.values.delete(value);
    this.sync();
    return enabled;
  }
  contains(value) { return this.values.has(value); }
  set(value) { this.values = new Set(String(value).split(/\s+/u).filter(Boolean)); this.sync(); }
  sync() { this.element._className = [...this.values].join(" "); }
}

class ElementStub {
  constructor(tagName, documentRef) {
    this.tagName = tagName.toUpperCase();
    this.ownerDocument = documentRef;
    this.children = [];
    this.parentNode = null;
    this.attributes = new Map();
    this.listeners = new Map();
    this.dataset = {};
    this.classList = new ClassList(this);
    const properties = new Map();
    this.style = {
      setProperty: (name, value) => properties.set(name, value),
      getPropertyValue: name => properties.get(name) ?? ""
    };
    this._className = "";
    this.textContent = "";
    this.id = "";
  }
  get className() { return this._className; }
  set className(value) { this.classList.set(value); }
  append(...items) {
    items.forEach(item => {
      if (typeof item === "string") return;
      item.parentNode = this;
      this.children.push(item);
    });
  }
  appendChild(child) { this.append(child); return child; }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  removeAttribute(name) { this.attributes.delete(name); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  addEventListener(type, listener) {
    const listeners = this.listeners.get(type) ?? [];
    listeners.push(listener);
    this.listeners.set(type, listeners);
  }
  removeEventListener(type, listener) {
    this.listeners.set(type, (this.listeners.get(type) ?? []).filter(item => item !== listener));
  }
  dispatchEvent(event) {
    if (!event.target) event.target = this;
    event.currentTarget = this;
    (this.listeners.get(event.type) ?? []).forEach(listener => listener(event));
    if (event.bubbles !== false && this.parentNode) this.parentNode.dispatchEvent(event);
  }
  click() { this.dispatchEvent(event("click")); }
  focus() { this.ownerDocument.activeElement = this; }
  contains(candidate) { return candidate === this || this.children.some(child => child.contains(candidate)); }
  closest(selector) {
    if (selector === "button[data-view]" && this.tagName === "BUTTON" && this.dataset.view) return this;
    return this.parentNode?.closest?.(selector) ?? null;
  }
}

class DocumentStub {
  constructor(lang) {
    this.listeners = new Map();
    this.activeElement = null;
    this.documentElement = new ElementStub("html", this);
    this.documentElement.lang = lang;
  }
  createElement(tagName) { return new ElementStub(tagName, this); }
  addEventListener(type, listener) { this.listeners.set(type, listener); }
  removeEventListener(type, listener) {
    if (this.listeners.get(type) === listener) this.listeners.delete(type);
  }
  dispatchEvent(value) { this.listeners.get(value.type)?.(value); }
}

const site = {
  navigation: [
    { label: "Engineering Notes", view: "engineering-notes" },
    { label: "Experience Lab", view: "experience-lab" },
    { label: "About", view: "about" }
  ]
};

function event(type, values = {}) {
  return { type, bubbles: true, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, ...values };
}

function all(root) { return root.children.flatMap(child => [child, ...all(child)]); }
function byClass(root, name) { return all(root).find(item => item.classList.contains(name)); }
function byView(root, view) {
  return all(root).find(item => item.dataset.view === view && item.classList.contains("topbar__link"));
}

function setup(lang = "en") {
  const documentRef = new DocumentStub(lang);
  const navigations = [];
  const header = createNavbar(site, "engineering-notes", view => navigations.push(view), {
    documentRef
  });
  return { documentRef, navigations, header, navigation: byClass(header, "topbar__nav") };
}

test("renders approved icon links in a shared capsule with accessible names", () => {
  const { header, navigation } = setup();
  assert.equal(navigation.id, "main-navigation");
  assert.equal(navigation.style.getPropertyValue("--nav-item-count"), "4");
  assert.equal(navigation.style.getPropertyValue("--nav-active-shift"), "0%");
  assert.deepEqual(site.navigation.map(item => byView(header, item.view).getAttribute("aria-label")), site.navigation.map(item => item.label));
  assert.equal(byView(header, "engineering-notes").getAttribute("aria-current"), "page");
  assert.ok(byView(header, "engineering-notes").children[0].src.endsWith("engineering-notebook.svg"));
  assert.ok(byView(header, "experience-lab").children[0].src.endsWith("experience-lab.svg"));
  assert.ok(byView(header, "about").children[0].src.endsWith("about-d2r.svg"));
  assert.equal(all(header).filter(item => item.classList.contains("topbar__link")).length, 4);
});

test("moves the active capsule on the same DOM node and preserves routing", () => {
  const { header, navigation, navigations } = setup();
  header.setActiveView("about");
  assert.equal(navigation.style.getPropertyValue("--nav-active-shift"), "200%");
  assert.equal(byView(header, "engineering-notes").getAttribute("aria-current"), null);
  assert.equal(byView(header, "about").getAttribute("aria-current"), "page");
  byView(header, "about").click();
  assert.deepEqual(navigations, ["about"]);
  header.setActiveView("missing-account-route");
  assert.equal(navigation.style.getPropertyValue("--nav-active-shift"), "200%");
  assert.equal(byView(header, "about").getAttribute("aria-current"), "page");
});

test("nested icon activates its existing button; destroy removes the handler", () => {
  const { header, navigations } = setup();
  byView(header, "experience-lab").children[0].click();
  assert.deepEqual(navigations, ["experience-lab"]);
  header.destroy();
  byView(header, "about").click();
  assert.deepEqual(navigations, ["experience-lab"]);
});

test("locale updates preserve all approved icon artwork", () => {
  const { header } = setup();
  const lab = byView(header, "experience-lab");
  const artwork = lab.children[0];
  updateNavigationLabel(lab, "Laboratorio de experiencias");
  assert.equal(lab.getAttribute("aria-label"), "Laboratorio de experiencias");
  assert.equal(lab.getAttribute("title"), "Laboratorio de experiencias");
  assert.equal(lab.children[0], artwork);
  assert.equal(artwork.getAttribute("aria-hidden"), "true");
  const notes = byView(header, "engineering-notes");
  updateNavigationLabel(notes, "Notas de ingeniería");
  assert.equal(notes.getAttribute("aria-label"), "Notas de ingeniería");
  assert.ok(notes.children[0].src.endsWith("engineering-notebook.svg"));
  assert.equal(notes.children.length, 1);
  assert.equal(all(header).filter(item => item.classList.contains("topbar__link")).length, 4);
});

for (const [lang, label] of [["es", "Mi D2R"], ["en", "My D2R"]]) {
  test(`links to Mi D2R in ${lang} without intercepting navigation`, () => {
    const { header, navigations } = setup(lang);
    const account = byClass(header, "topbar__account");
    assert.equal(account.tagName, "A");
    assert.equal(account.href, "https://mi.d2rautomation.com/");
    assert.equal(account.getAttribute("aria-label"), label);
    assert.equal(account.getAttribute("aria-current"), null);
    assert.ok(account.children[0].src.endsWith("engineering-account.svg"));
    account.click();
    assert.deepEqual(navigations, []);
  });
}
