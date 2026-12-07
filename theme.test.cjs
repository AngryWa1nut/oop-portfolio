const assert = require("node:assert/strict");
const test = require("node:test");
const { ThemePreference, ThemeStorage, mountTheme } = require("./theme.js");

test("system changes apply only when System is selected", () => {
  const preference = new ThemePreference(null, false);

  preference.updateSystem(true);
  assert.equal(preference.effectiveTheme, "dark");

  assert.equal(preference.choose("light"), true);
  preference.updateSystem(false);
  preference.updateSystem(true);
  assert.equal(preference.effectiveTheme, "light");

  assert.equal(preference.choose("system"), true);
  assert.equal(preference.effectiveTheme, "dark");
});

test("invalid saved values fall back to System and invalid requests preserve the current mode", () => {
  const preference = new ThemePreference("sepia", true);
  assert.equal(preference.mode, "system");
  assert.equal(preference.effectiveTheme, "dark");

  preference.choose("light");
  assert.equal(preference.choose("sepia"), false);
  assert.equal(preference.mode, "light");
  assert.equal(preference.effectiveTheme, "light");
});

test("unavailable localStorage falls back without throwing", () => {
  const storage = new ThemeStorage(() => {
    throw new Error("Storage blocked");
  });
  assert.equal(storage.load(), null);
  assert.doesNotThrow(() => storage.save("dark"));
});

test("the page entry point keeps display, theme color and saved selection in sync", () => {
  const event = {};
  const storage = new Map([["juhwan-theme", "dark"]]);
  const label = { hidden: true };
  const meta = { setAttribute(name, value) { this[name] = value; } };
  const select = {
    value: "system",
    closest: () => label,
    addEventListener: (type, listener) => { event[type] = listener; },
  };
  const document = {
    documentElement: { dataset: {} },
    querySelector: selector => selector === "#theme-mode" ? select : meta,
    addEventListener: (type, listener) => { event[type] = listener; },
  };
  const browser = {
    matchMedia: () => ({
      matches: false,
      addEventListener: (_type, listener) => { event.systemChange = listener; },
    }),
    localStorage: {
      getItem: key => storage.get(key),
      setItem: (key, value) => storage.set(key, value),
    },
  };

  mountTheme(browser, document);
  assert.equal(document.documentElement.dataset.theme, "light");
  event.DOMContentLoaded();
  assert.equal(label.hidden, false);
  assert.equal(select.value, "system");

  select.value = "dark";
  event.change();
  assert.equal(storage.get("oop-portfolio-theme"), "dark");
  assert.equal(storage.get("juhwan-theme"), "dark");
  assert.equal(document.documentElement.dataset.theme, "dark");
  assert.equal(meta.content, "#19191d");

  select.value = "sepia";
  event.change();
  assert.equal(select.value, "dark");
  assert.equal(storage.get("oop-portfolio-theme"), "dark");

  mountTheme(browser, document);
  event.DOMContentLoaded();
  assert.equal(select.value, "dark");

  select.value = "system";
  event.change();
  assert.equal(storage.get("oop-portfolio-theme"), "system");
  assert.equal(document.documentElement.dataset.theme, "light");
  assert.equal(meta.content, "#ffffff");
  event.systemChange({ matches: true });
  assert.equal(document.documentElement.dataset.theme, "dark");
  assert.equal(select.value, "system");
});
