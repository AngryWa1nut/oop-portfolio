(() => {
  const root = document.documentElement;
  const toggle = document.querySelector(".theme-toggle");
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  let hasPreference = false;
  try { hasPreference = ["dark", "light"].includes(localStorage.getItem("juhwan-theme")); } catch (_) { /* Use system preference. */ }

  function updateTheme(theme) {
    root.dataset.theme = theme;
    if (toggle) {
      toggle.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
      toggle.setAttribute("aria-pressed", String(theme === "dark"));
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#19191d" : "#ffffff");
  }
  if (toggle) {
    toggle.hidden = false;
    updateTheme(root.dataset.theme);
    toggle.addEventListener("click", () => {
      const theme = root.dataset.theme === "dark" ? "light" : "dark";
      hasPreference = true;
      updateTheme(theme);
      try { localStorage.setItem("juhwan-theme", theme); } catch (_) { /* Theme still works without storage. */ }
    });
  }
  systemTheme.addEventListener("change", event => {
    if (!hasPreference) updateTheme(event.matches ? "dark" : "light");
  });

  const links = [...document.querySelectorAll(".section-link")];
  const sections = [...document.querySelectorAll(".academic-profile > section[id]")];
  function updateNavigation() {
    let current = "about";
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= 160) current = section.id;
    }
    if (current === "publications") current = "research";
    if (current === "education" || current === "tools") current = "experience";
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = "contact";
    links.forEach(link => {
      if (link.hash === `#${current}`) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  let scheduled = false;
  window.addEventListener("scroll", () => {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(() => { updateNavigation(); scheduled = false; });
    }
  }, { passive: true });
  window.addEventListener("resize", updateNavigation);
  updateNavigation();
})();
