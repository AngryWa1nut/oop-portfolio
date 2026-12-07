(() => {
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
