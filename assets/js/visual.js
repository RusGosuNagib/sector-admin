/* Sector UI :: Visual Kit demo controls */
(function () {
  "use strict";

  var replay = document.querySelector("[data-replay-fx]");
  if (replay) {
    replay.addEventListener("click", function () {
      var root = document.querySelector(".visual-page");
      if (!root) return;

      if (typeof root.getAnimations === "function") {
        root.getAnimations({ subtree: true }).forEach(function (animation) {
          try {
            animation.cancel();
            animation.play();
          } catch { /* noop */ }
        });
      }

      if (window.sectorToast) {
        window.sectorToast("FX replayed", "Visual animations restarted.", "accent");
      }
    });
  }

  document.querySelectorAll(".media-tabs").forEach(function (group) {
    group.addEventListener("click", function (event) {
      var button = event.target.closest("button");
      if (!button) return;

      group.querySelectorAll("button").forEach(function (item) {
        var active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", active ? "true" : "false");
      });
    });
  });

  [
    { selector: ".news-tabs", attr: "aria-pressed" },
    { selector: ".matrix__editions-row", attr: "aria-pressed" },
    { selector: ".matrix__platforms", attr: "aria-pressed" }
  ].forEach(function (config) {
    document.querySelectorAll(config.selector).forEach(function (group) {
      group.addEventListener("click", function (event) {
        var button = event.target.closest("button");
        if (!button) return;

        group.querySelectorAll("button").forEach(function (item) {
          var active = item === button;
          item.classList.toggle("is-active", active);
          if (config.attr) item.setAttribute(config.attr, active ? "true" : "false");
        });
      });
    });
  });

  document.querySelectorAll(".media-pager").forEach(function (pager) {
    var ui = pager.closest(".media-ui");
    var pages = ui ? ui.querySelector(".media-pages") : null;
    if (!pages) return;

    var items = Array.prototype.slice.call(pages.querySelectorAll("span"));

    function move(step) {
      var index = items.findIndex(function (item) {
        return item.classList.contains("is-active");
      });
      if (index < 0) index = 0;
      index = (index + step + items.length) % items.length;
      items.forEach(function (item, i) {
        item.classList.toggle("is-active", i === index);
      });
    }

    var prev = pager.querySelector("[data-media-prev]");
    var next = pager.querySelector("[data-media-next]");
    if (prev) prev.addEventListener("click", function () { move(-1); });
    if (next) next.addEventListener("click", function () { move(1); });
  });
})();
