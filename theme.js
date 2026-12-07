(() => {
  const themeModes = ["system", "light", "dark"];

  class ThemePreference {
    #mode;
    #systemDark;

    constructor(savedMode, systemDark) {
      this.#mode = themeModes.includes(savedMode) ? savedMode : "system";
      this.#systemDark = systemDark;
    }

    get mode() {
      return this.#mode;
    }

    get effectiveTheme() {
      if (this.#mode !== "system") return this.#mode;
      return this.#systemDark ? "dark" : "light";
    }

    choose(mode) {
      if (!themeModes.includes(mode)) return false;
      this.#mode = mode;
      return true;
    }

    updateSystem(systemDark) {
      this.#systemDark = systemDark;
    }
  }

  class ThemeStorage {
    #getStorage;
    #key = "oop-portfolio-theme";

    constructor(getStorage) {
      this.#getStorage = getStorage;
    }

    load() {
      try {
        return this.#getStorage().getItem(this.#key);
      } catch {
        return null;
      }
    }

    save(mode) {
      try {
        this.#getStorage().setItem(this.#key, mode);
      } catch {
        // The in-memory preference still applies to the current page.
      }
    }
  }

  class ThemeView {
    #document;
    #select;

    constructor(document) {
      this.#document = document;
    }

    connect(onChoose) {
      this.#select = this.#document.querySelector("#theme-mode");
      this.#select.addEventListener("change", () => onChoose(this.#select.value));
      this.#select.closest("label").hidden = false;
    }

    render(mode, theme) {
      this.#document.documentElement.dataset.theme = theme;
      this.#document.querySelector('meta[name="theme-color"]')
        .setAttribute("content", theme === "dark" ? "#19191d" : "#ffffff");
      if (this.#select) this.#select.value = mode;
    }
  }

  function mountTheme(browser, document) {
    const system = browser.matchMedia("(prefers-color-scheme: dark)");
    const storage = new ThemeStorage(() => browser.localStorage);
    const preference = new ThemePreference(storage.load(), system.matches);
    const view = new ThemeView(document);
    const render = () => view.render(preference.mode, preference.effectiveTheme);

    render();
    document.addEventListener("DOMContentLoaded", () => {
      view.connect(mode => {
        if (preference.choose(mode)) storage.save(preference.mode);
        render();
      });
      render();
    }, { once: true });

    system.addEventListener("change", event => {
      preference.updateSystem(event.matches);
      render();
    });
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { ThemePreference, ThemeStorage, mountTheme };
  } else {
    mountTheme(window, document);
  }
})();
