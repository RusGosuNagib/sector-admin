/* Applied before first paint to avoid a flash of default appearance. */
(function () {
  window.Sector = window.Sector || {};
  window.Sector.prefs = { key: "sector.prefs" };

  try {
    var prefs = JSON.parse(localStorage.getItem("sector.prefs") || "null");
    if (!prefs || typeof prefs !== "object") return;

    var html = document.documentElement;

    if (prefs.accent) html.setAttribute("data-accent", prefs.accent);
    if (prefs.scan === false) html.classList.add("fx-scan-off");
    if (prefs.grid === false) html.classList.add("fx-grid-off");
    if (prefs.motion === false) html.classList.add("fx-motion-off");
    if (prefs.sidebar === "collapsed") html.setAttribute("data-sidebar", "collapsed");
    if (prefs.density === "compact") html.setAttribute("data-density", "compact");
    if (prefs.locale) html.setAttribute("lang", prefs.locale);
    var theme = prefs.theme || "system";
    var resolved = theme === "system"
      ? (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
      : theme;
    html.setAttribute("data-theme", resolved === "light" ? "light" : "dark");
  } catch { /* storage unavailable */ }
})();
