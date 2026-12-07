(() => {
  let preference;
  try { preference = localStorage.getItem("juhwan-theme"); } catch (_) { /* Storage may be unavailable. */ }
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = preference === "light" || preference === "dark" ? preference : systemDark ? "dark" : "light";
  document.documentElement.dataset.theme = theme;
})();
