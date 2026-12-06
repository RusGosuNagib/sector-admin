/* ============================================================
   Sector UI :: app behaviour
   no dependencies — sidebar, dropdowns, tabs, modals, tables,
   forms, toasts, appearance settings
   ============================================================ */

(function () {
  "use strict";

  var dom = window.Sector.dom;
  var $ = dom.$;
  var $$ = dom.$$;

  var PREF_KEY = "sector.prefs";
  var prefs = { accent: "yellow", scan: true, grid: true, motion: true, sidebar: "expanded", density: "comfortable", locale: "", theme: "system" };
  var ACCENT_PRESETS = { yellow: "#ffc400", cyan: "#28e0ff", red: "#ff2e46", green: "#a8ff3e" };
  var ACCENT_TOKENS = {
    dark: {
      yellow: { "--accent": "#ffc400", "--accent-2": "#ffe066", "--accent-soft": "rgba(255,196,0,.12)", "--accent-faint": "rgba(255,196,0,.045)", "--accent-line": "rgba(255,196,0,.32)", "--accent-wash": "rgba(255,196,0,.16)", "--accent-ink": "#0a0a0a" },
      cyan: { "--accent": "#28e0ff", "--accent-2": "#a6f2ff", "--accent-soft": "rgba(40,224,255,.12)", "--accent-faint": "rgba(40,224,255,.05)", "--accent-line": "rgba(40,224,255,.34)", "--accent-wash": "rgba(40,224,255,.16)", "--accent-ink": "#0a0a0a" },
      red: { "--accent": "#ff2e46", "--accent-2": "#ff8a99", "--accent-soft": "rgba(255,46,70,.13)", "--accent-faint": "rgba(255,46,70,.05)", "--accent-line": "rgba(255,46,70,.36)", "--accent-wash": "rgba(255,46,70,.16)", "--accent-ink": "#0a0a0a" },
      green: { "--accent": "#a8ff3e", "--accent-2": "#d2ff8f", "--accent-soft": "rgba(168,255,62,.12)", "--accent-faint": "rgba(168,255,62,.045)", "--accent-line": "rgba(168,255,62,.33)", "--accent-wash": "rgba(168,255,62,.15)", "--accent-ink": "#0a0a0a" }
    },
    light: {
      yellow: { "--accent": "#946300", "--accent-2": "#c08a00", "--accent-soft": "rgba(148,99,0,.12)", "--accent-faint": "rgba(148,99,0,.05)", "--accent-line": "rgba(148,99,0,.34)", "--accent-wash": "rgba(148,99,0,.14)", "--accent-ink": "#ffffff" },
      cyan: { "--accent": "#006d8f", "--accent-2": "#008fb8", "--accent-soft": "rgba(0,109,143,.12)", "--accent-faint": "rgba(0,109,143,.05)", "--accent-line": "rgba(0,109,143,.34)", "--accent-wash": "rgba(0,109,143,.16)", "--accent-ink": "#ffffff" },
      red: { "--accent": "#b3261e", "--accent-2": "#d13a32", "--accent-soft": "rgba(179,38,30,.12)", "--accent-faint": "rgba(179,38,30,.05)", "--accent-line": "rgba(179,38,30,.34)", "--accent-wash": "rgba(179,38,30,.16)", "--accent-ink": "#ffffff" },
      green: { "--accent": "#3f6f00", "--accent-2": "#5a9400", "--accent-soft": "rgba(63,111,0,.12)", "--accent-faint": "rgba(63,111,0,.05)", "--accent-line": "rgba(63,111,0,.34)", "--accent-wash": "rgba(63,111,0,.16)", "--accent-ink": "#ffffff" }
    }
  };
  var SEARCH_CONFIG = (window.SECTOR_CONFIG && window.SECTOR_CONFIG.search) || {};

  /**
   * Apply custom properties declared as data-var="--name:value; --other:value".
   * Keeps markup free of inline style attributes for a strict CSP.
   * @param {ParentNode} [root]
   * @returns {void}
   */
  function applyCssVars(root) {
    $$("[data-var]", root || document).forEach(function (el) {
      var declarations = el.getAttribute("data-var") || "";

      declarations.split(";").forEach(function (declaration) {
        var split = declaration.indexOf(":");
        if (split === -1) return;

        var name = declaration.slice(0, split).trim();
        var value = declaration.slice(split + 1).trim();
        if (name.indexOf("--") === 0 && value) el.style.setProperty(name, value);
      });
    });
  }

  /* ----------------------------------------------------------
     prefs
     ---------------------------------------------------------- */

  function loadPrefs() {
    try {
      var saved = JSON.parse(localStorage.getItem(PREF_KEY) || "null");
      if (saved && typeof saved === "object") {
        if (saved.accent) prefs.accent = saved.accent;
        if (typeof saved.scan === "boolean") prefs.scan = saved.scan;
        if (typeof saved.grid === "boolean") prefs.grid = saved.grid;
        if (typeof saved.motion === "boolean") prefs.motion = saved.motion;
        if (saved.sidebar === "collapsed" || saved.sidebar === "expanded") prefs.sidebar = saved.sidebar;
        if (saved.density === "comfortable" || saved.density === "compact") prefs.density = saved.density;
        if (typeof saved.locale === "string") prefs.locale = saved.locale;
        if (["system", "dark", "light"].indexOf(saved.theme) !== -1) prefs.theme = saved.theme;
      }
    } catch { /* storage unavailable */ }
  }

  function rgbFromHex(hex) {
    var value = String(hex).replace("#", "");
    if (value.length === 3) value = value[0] + value[0] + value[1] + value[1] + value[2] + value[2];
    var number = parseInt(value, 16);
    return { r: (number >> 16) & 255, g: (number >> 8) & 255, b: number & 255 };
  }

  function channel(value) {
    var c = value / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  }

  function luminance(hex) {
    var rgb = rgbFromHex(hex);
    return 0.2126 * channel(rgb.r) + 0.7152 * channel(rgb.g) + 0.0722 * channel(rgb.b);
  }

  function contrastRatio(a, b) {
    var first = luminance(a);
    var second = luminance(b);
    var hi = Math.max(first, second);
    var lo = Math.min(first, second);
    return (hi + 0.05) / (lo + 0.05);
  }

  function applyAccentTokens(accent) {
    var html = document.documentElement;
    var custom = /^#[0-9a-f]{6}$/i.test(accent);
    var props = ["--accent", "--accent-2", "--accent-soft", "--accent-faint", "--accent-line", "--accent-wash", "--accent-ink"];

    props.forEach(function (prop) { html.style.removeProperty(prop); });

    if (!custom) {
      var mode = html.getAttribute("data-theme") === "light" ? "light" : "dark";
      var preset = (ACCENT_TOKENS[mode] && ACCENT_TOKENS[mode][accent]) || ACCENT_TOKENS[mode].yellow;
      props.forEach(function (prop) {
        if (preset[prop]) html.style.setProperty(prop, preset[prop]);
      });
      html.setAttribute("data-accent", accent);
      var presetTheme = document.querySelector('meta[name="theme-color"]');
      if (presetTheme) presetTheme.setAttribute("content", preset["--accent"]);
      return null;
    }

    var rgb = rgbFromHex(accent);
    var rgba = function (alpha) { return "rgba(" + rgb.r + "," + rgb.g + "," + rgb.b + "," + alpha + ")"; };
    var light = rgbFromHex("#ffffff");
    var mixed = {
      r: Math.round(rgb.r + (light.r - rgb.r) * 0.35),
      g: Math.round(rgb.g + (light.g - rgb.g) * 0.35),
      b: Math.round(rgb.b + (light.b - rgb.b) * 0.35)
    };
    var lighter = "#" + [mixed.r, mixed.g, mixed.b].map(function (value) {
      return value.toString(16).padStart(2, "0");
    }).join("");
    var onAccent = contrastRatio(accent, "#0a0a0a") >= contrastRatio(accent, "#ffffff") ? "#0a0a0a" : "#ffffff";

    html.setAttribute("data-accent", "custom");
    var theme = document.querySelector('meta[name="theme-color"]');
    if (theme) theme.setAttribute("content", accent);
    html.style.setProperty("--accent", accent);
    html.style.setProperty("--accent-2", lighter);
    html.style.setProperty("--accent-soft", rgba(0.12));
    html.style.setProperty("--accent-faint", rgba(0.045));
    html.style.setProperty("--accent-line", rgba(0.32));
    html.style.setProperty("--accent-wash", rgba(0.16));
    html.style.setProperty("--accent-ink", onAccent);

    return {
      onSurface: contrastRatio(accent, "#0b0c0e"),
      onAccent: contrastRatio(accent, onAccent),
      ink: onAccent
    };
  }

  function applyPrefs() {
    var html = document.documentElement;
    var resolvedTheme = prefs.theme === "system"
      ? (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
      : prefs.theme;
    html.setAttribute("data-theme", resolvedTheme === "light" ? "light" : "dark");
    applyAccentTokens(prefs.accent);
    html.classList.toggle("fx-scan-off", !prefs.scan);
    html.classList.toggle("fx-grid-off", !prefs.grid);
    html.classList.toggle("fx-motion-off", !prefs.motion);
    html.setAttribute("data-sidebar", prefs.sidebar);
    html.setAttribute("data-density", prefs.density);

    $$("[data-density-set]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-density-set") === prefs.density);
    });

    $$("[data-theme-set]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-theme-set") === prefs.theme);
    });

    $$("[data-locale-set]").forEach(function (btn) {
      var current = window.Sector.i18n ? window.Sector.i18n.language : prefs.locale;
      btn.classList.toggle("is-active", btn.getAttribute("data-locale-set") === current);
    });

    $$("[data-accent-custom]").forEach(function (input) {
      input.value = /^#[0-9a-f]{6}$/i.test(prefs.accent)
        ? prefs.accent
        : (ACCENT_PRESETS[prefs.accent] || "#ffc400");
    });

    $$("[data-accent-set]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-accent-set") === prefs.accent);
    });

    $$("[data-fx]").forEach(function (input) {
      var key = input.getAttribute("data-fx");
      if (key === "motion") input.checked = prefs.motion;
      else input.checked = !!prefs[key];
    });

    $$("[data-sidebar-collapse]").forEach(function (btn) {
      var collapsed = prefs.sidebar === "collapsed";
      var label = collapsed ? "Expand sidebar" : "Collapse sidebar";
      btn.setAttribute("aria-expanded", collapsed ? "false" : "true");
      btn.setAttribute("aria-label", label);
      var text = btn.querySelector(".sidebar__collapse-text");
      if (text) text.textContent = label;
    });
  }

  function savePrefs() {
    try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch { /* ignore */ }
  }

  function setAccent(name) {
    prefs.accent = name;
    applyPrefs();
    savePrefs();
    document.dispatchEvent(new CustomEvent("sector:accent"));
  }

  /* ----------------------------------------------------------
     toasts
     ---------------------------------------------------------- */

  function toast(title, message, type, options) {
    var stack = $("#toasts");

    if (!stack) {
      stack = document.createElement("div");
      stack.className = "toast-stack";
      stack.id = "toasts";
      document.body.appendChild(stack);
    }

    var icons = { ok: "check", danger: "alert-circle", warn: "alert-triangle", accent: "info" };
    var el = document.createElement("div");
    el.className = "toast" + (type ? " toast--" + type : "");
    if (type === "danger") el.setAttribute("role", "alert");
    el.innerHTML =
      '<span class="ico" data-icon="' + (icons[type] || "info") + '"></span>' +
      '<div><strong></strong><p></p></div>' +
      '<button class="toast__close" type="button" aria-label="Dismiss"><span class="ico" data-icon="close"></span></button>';

    el.querySelector("strong").textContent = title || "System notice";
    el.querySelector("p").textContent = message || "";

    if (options && options.actionLabel) {
      var action = document.createElement("button");
      action.type = "button";
      action.className = "toast__action";
      action.textContent = options.actionLabel;
      action.addEventListener("click", function () {
        if (typeof options.onAction === "function") options.onAction();
        remove();
      });
      el.querySelector("div").appendChild(action);
    }

    stack.appendChild(el);

    if (window.SectorIcons) window.SectorIcons.render(el);

    var timer = setTimeout(remove, (options && options.duration) || 4600);

    function remove() {
      clearTimeout(timer);
      if (!el.parentNode) return;
      el.classList.add("is-leaving");
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 220);
    }

    el.querySelector(".toast__close").addEventListener("click", remove);
    return el;
  }

  window.sectorToast = toast;

  /* ----------------------------------------------------------
     sidebar
     ---------------------------------------------------------- */

  function initSidebar() {
    function syncSidebarAria() {
      var open = document.body.classList.contains("sidebar-open");
      $$("[data-sidebar-toggle]").forEach(function (btn) {
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    $$("[data-sidebar-open], [data-sidebar-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.body.classList.toggle("sidebar-open");
        syncSidebarAria();
      });
    });

    $$("[data-sidebar-close]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.body.classList.remove("sidebar-open");
        syncSidebarAria();
      });
    });

    $$(".sidebar .nav-link").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.innerWidth <= 1180) document.body.classList.remove("sidebar-open");
      });
    });
  }

  function initSidebarCollapse() {
    $$("[data-sidebar-collapse]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        prefs.sidebar = prefs.sidebar === "collapsed" ? "expanded" : "collapsed";
        applyPrefs();
        savePrefs();
        if (window.SectorCharts) {
          window.setTimeout(function () {
            $$("canvas[data-chart]").forEach(function (canvas) {
              if (canvas.getBoundingClientRect().width) window.SectorCharts.render(canvas, false);
            });
          }, 280);
        }
      });
    });
  }

  function initSidebarTips() {
    var tip = document.createElement("div");
    tip.className = "side-tip";
    tip.hidden = true;
    document.body.appendChild(tip);

    function hide() {
      tip.hidden = true;
    }

    function show(link) {
      if (window.innerWidth <= 1180) return;
      if (document.documentElement.getAttribute("data-sidebar") !== "collapsed") return;

      var label = link.getAttribute("data-side-label");
      if (!label) return;

      tip.textContent = label;
      tip.hidden = false;

      var rect = link.getBoundingClientRect();
      var top = rect.top + rect.height / 2 - tip.offsetHeight / 2;
      top = Math.max(6, Math.min(window.innerHeight - tip.offsetHeight - 6, top));

      tip.style.left = Math.round(rect.right + 10) + "px";
      tip.style.top = Math.round(top) + "px";
    }

    $$(".nav-link[data-side-label]").forEach(function (link) {
      link.addEventListener("mouseenter", function () { show(link); });
      link.addEventListener("focus", function () { show(link); });
      link.addEventListener("mouseleave", hide);
      link.addEventListener("blur", hide);
      link.addEventListener("click", hide);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") hide();
    });
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
  }

  /* ----------------------------------------------------------
     dropdowns
     ---------------------------------------------------------- */

  function closeDropdowns() {
    $$(".dropdown.is-open").forEach(function (dd) {
      dd.classList.remove("is-open");
      var toggle = $("[data-dropdown-toggle]", dd);
      if (toggle) toggle.setAttribute("aria-expanded", "false");
    });
  }

  function initDropdowns() {
    document.addEventListener("click", function (event) {
      var toggle = event.target.closest("[data-dropdown-toggle]");

      if (toggle) {
        var dd = toggle.closest(".dropdown");
        var wasOpen = dd.classList.contains("is-open");
        closeDropdowns();
        if (!wasOpen) {
          dd.classList.add("is-open");
          toggle.setAttribute("aria-expanded", "true");
        }
        return;
      }

      if (!event.target.closest(".dropdown")) closeDropdowns();
    });
  }

  /* ----------------------------------------------------------
     alerts
     ---------------------------------------------------------- */

  function initAlerts() {
    document.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-dismiss]");
      if (!btn) return;
      var alert = btn.closest(".alert");
      if (alert) alert.classList.add("is-hidden");
    });
  }

  /* ----------------------------------------------------------
     tabs
     ---------------------------------------------------------- */

  function initTabs() {
    $$("[data-tabs]").forEach(function (group) {
      var buttons = $$("[data-tab]", group);
      if (!buttons.length) return;

      var scope = group.closest("[data-tabs-scope]") || group.parentElement;
      var panels = $$("[data-tab-panel]", scope);

      group.setAttribute("role", "tablist");
      if (!group.hasAttribute("aria-label") && !group.hasAttribute("aria-labelledby")) {
        group.setAttribute("aria-label", "Tabs");
      }

      buttons.forEach(function (btn) {
        var id = btn.getAttribute("data-tab");
        var panel = panels.filter(function (item) {
          return item.getAttribute("data-tab-panel") === id;
        })[0];

        if (!btn.id) btn.id = "tab-" + id;
        btn.setAttribute("role", "tab");

        if (panel) {
          if (!panel.id) panel.id = "panel-" + id;
          btn.setAttribute("aria-controls", panel.id);
          panel.setAttribute("role", "tabpanel");
          panel.setAttribute("aria-labelledby", btn.id);
          panel.hidden = !btn.classList.contains("is-active");
        }

        var active = btn.classList.contains("is-active");
        btn.setAttribute("aria-selected", active ? "true" : "false");
        btn.tabIndex = active ? 0 : -1;
      });

      function activate(btn, focus) {
        var id = btn.getAttribute("data-tab");

        buttons.forEach(function (item) {
          var active = item === btn;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-selected", active ? "true" : "false");
          item.tabIndex = active ? 0 : -1;
        });

        panels.forEach(function (panel) {
          panel.hidden = panel.getAttribute("data-tab-panel") !== id;
        });

        if (focus) btn.focus();

        if (window.SectorCharts) {
          $$("canvas[data-chart]", scope).forEach(function (canvas) {
            if (canvas.getBoundingClientRect().width) window.SectorCharts.render(canvas, true);
          });
        }
      }

      buttons.forEach(function (btn, index) {
        btn.addEventListener("click", function () { activate(btn, false); });

        btn.addEventListener("keydown", function (event) {
          var next = null;

          if (event.key === "ArrowRight") next = buttons[(index + 1) % buttons.length];
          else if (event.key === "ArrowLeft") next = buttons[(index - 1 + buttons.length) % buttons.length];
          else if (event.key === "Home") next = buttons[0];
          else if (event.key === "End") next = buttons[buttons.length - 1];

          if (next) {
            event.preventDefault();
            activate(next, true);
          }
        });
      });

      var initial = buttons.filter(function (btn) {
        return btn.classList.contains("is-active");
      })[0] || buttons[0];

      activate(initial, false);
    });
  }

  /* ----------------------------------------------------------
     overlays: modals + settings drawer
     ---------------------------------------------------------- */

  var activeModal = null;
  var modalReturnFocus = null;
  var settingsReturnFocus = null;

  function syncOverlayState() {
    var settings = $("#settings");
    var settingsOpen = !!settings && settings.classList.contains("is-open");
    var modalOpen = !!$(".modal.is-open");
    var open = settingsOpen || modalOpen;

    dom.setInert($(".app"), open);

    if (settings) {
      settings.setAttribute("aria-hidden", settingsOpen ? "false" : "true");
      dom.setInert(settings, !settingsOpen);
    }

    dom.lockScroll(open);
  }

  function openModal(modal, opener) {
    if (!modal) return;

    var settings = $("#settings");
    if (settings && settings.classList.contains("is-open")) closeSettings(false);

    activeModal = modal;
    modalReturnFocus = opener || document.activeElement;
    modal.classList.add("is-open");
    syncOverlayState();
    dom.focusFirst(modal);
  }

  function closeModal(modal, restoreFocus) {
    if (!modal) return;
    modal.classList.remove("is-open");

    if (activeModal === modal) {
      var target = modalReturnFocus;
      activeModal = null;
      modalReturnFocus = null;
      syncOverlayState();
      if (restoreFocus !== false) dom.focusElement(target);
    } else {
      syncOverlayState();
    }
  }

  function openSettings(opener) {
    var drawer = $("#settings");
    if (!drawer) return;

    if (activeModal) closeModal(activeModal, false);

    settingsReturnFocus = opener || document.activeElement;
    drawer.classList.add("is-open");
    document.body.classList.add("settings-open");
    $$("[data-settings-open]").forEach(function (btn) { btn.setAttribute("aria-expanded", "true"); });
    syncOverlayState();

    window.setTimeout(function () { dom.focusFirst(drawer); }, 30);
  }

  function closeSettings(restoreFocus) {
    var drawer = $("#settings");
    if (!drawer || !drawer.classList.contains("is-open")) return;

    var target = settingsReturnFocus;
    settingsReturnFocus = null;
    drawer.classList.remove("is-open");
    document.body.classList.remove("settings-open");
    $$("[data-settings-open]").forEach(function (btn) { btn.setAttribute("aria-expanded", "false"); });
    syncOverlayState();

    if (restoreFocus !== false) dom.focusElement(target);
  }

  function handleOverlayKeydown(event) {
    var drawer = $("#settings");
    var modal = $(".modal.is-open");
    var settingsOpen = !!drawer && drawer.classList.contains("is-open");
    var container = modal || (settingsOpen ? drawer : null);

    if (event.key === "Escape") {
      if (modal) { event.preventDefault(); closeModal(modal); return; }
      if (settingsOpen) { event.preventDefault(); closeSettings(); return; }
      closeDropdowns();
      document.body.classList.remove("sidebar-open");
      return;
    }

    if (event.key !== "Tab" || !container) return;
    dom.trapFocus(container, event);
  }

  function initModals() {
    document.addEventListener("click", function (event) {
      var opener = event.target.closest("[data-modal-open]");

      if (opener) {
        var modal = document.getElementById(opener.getAttribute("data-modal-open"));
        if (!modal) return;
        openModal(modal, opener);
        return;
      }

      var closer = event.target.closest("[data-modal-close]");
      if (closer) {
        closeModal(closer.closest(".modal"));
        return;
      }

      if (event.target.classList.contains("modal")) {
        closeModal(event.target);
        return;
      }

      var confirm = event.target.closest("[data-modal-confirm]");
      if (confirm) {
        closeModal(confirm.closest(".modal"));
        toast(
          confirm.getAttribute("data-confirm-title") || "Command confirmed",
          confirm.getAttribute("data-modal-confirm"),
          "ok"
        );
      }
    });

    document.addEventListener("keydown", handleOverlayKeydown);

    document.addEventListener("focusin", function (event) {
      var modal = $(".modal.is-open");
      if (!modal || modal.contains(event.target)) return;
      dom.focusFirst(modal);
    });
  }

  /* ----------------------------------------------------------
     settings drawer
     ---------------------------------------------------------- */

  function initSettings() {
    var drawer = $("#settings");
    if (!drawer) return;

    drawer.setAttribute("aria-hidden", "true");
    dom.setInert(drawer, true);
    syncOverlayState();

    $$("[data-settings-open]").forEach(function (btn) {
      btn.addEventListener("click", function () { openSettings(btn); });
    });

    $$("[data-settings-close]").forEach(function (btn) {
      btn.addEventListener("click", function () { closeSettings(); });
    });

    $$("[data-accent-set]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setAccent(btn.getAttribute("data-accent-set"));
      });
    });

    $$("[data-fx]").forEach(function (input) {
      input.addEventListener("change", function () {
        prefs[input.getAttribute("data-fx")] = input.checked;
        applyPrefs();
        savePrefs();
        if (window.SectorCharts && input.getAttribute("data-fx") === "motion") {
          $$("canvas[data-chart]").forEach(function (canvas) { window.SectorCharts.render(canvas, false); });
        }
      });
    });

    $$("[data-density-set]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        prefs.density = btn.getAttribute("data-density-set");
        applyPrefs();
        savePrefs();
      });
    });

    $$("[data-theme-set]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        prefs.theme = btn.getAttribute("data-theme-set");
        applyPrefs();
        savePrefs();
      });
    });

    $$("[data-locale-set]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        prefs.locale = btn.getAttribute("data-locale-set");
        savePrefs();
        window.location.reload();
      });
    });

    $$("[data-accent-custom]").forEach(function (input) {
      input.addEventListener("change", function () {
        var result = applyAccentTokens(input.value);
        prefs.accent = input.value;
        applyPrefs();
        savePrefs();
        document.dispatchEvent(new CustomEvent("sector:accent"));

        if (result && result.onSurface < 4.5) {
          toast("Low contrast accent", "The custom accent may be hard to read on dark surfaces.", "warn");
        }
      });
    });

    $$("[data-prefs-reset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        prefs = {
          accent: "yellow",
          scan: true,
          grid: true,
          motion: true,
          sidebar: "expanded",
          density: "comfortable",
          locale: "",
          theme: "system"
        };
        applyPrefs();
        savePrefs();
        document.dispatchEvent(new CustomEvent("sector:accent"));
        if (window.SectorCharts) {
          $$("canvas[data-chart]").forEach(function (canvas) {
            if (canvas.getBoundingClientRect().width) window.SectorCharts.render(canvas, false);
          });
        }
        toast("Preferences reset", "Appearance restored to defaults.", "ok");
      });
    });
  }

  /* ----------------------------------------------------------
     clock
     ---------------------------------------------------------- */

  function initClock() {
    var times = $$("[data-clock]");
    var dates = $$(".clock [data-date]");

    if (!times.length && !dates.length) return;

    function tick() {
      var now = new Date();
      var time = dom.formatClock(now);
      var date = dom.formatDate(now, {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric"
      });

      times.forEach(function (el) { el.textContent = time; });
      dates.forEach(function (el) { el.textContent = date; });
    }

    tick();
    setInterval(tick, 1000);
  }

  /* ----------------------------------------------------------
     tables
     ---------------------------------------------------------- */

  /* ----------------------------------------------------------
     server-mode table (data-table-mode="server")
     ---------------------------------------------------------- */

  function initServerTable(table) {
    var root = table.closest("[data-table-wrap]") || table.parentElement;
    var tbody = table.tBodies[0];
    if (!tbody) return;

    var tableId = table.id || table.getAttribute("data-table-name") || "server-table";
    var endpoint = table.getAttribute("data-endpoint") || "/api/transactions";
    var search = $("[data-table-search]", root);
    var filter = $("[data-table-filter]", root);
    var sizeSelect = $("[data-table-size]", root);
    var pager = $("[data-table-pager]", root);
    var countEls = $$("[data-table-count]", root);
    var bulk = $("[data-bulk]", root);
    var bulkCount = $("[data-bulk-count]", root);
    var checkAll = $("[data-check-all]", root);
    var loading = $("[data-table-loading]", root);
    var emptyState = $("[data-table-empty]", root);
    var tableWrap = $(".table-wrap", root);
    var exportBtn = $("[data-table-export]", root);
    var viewsSelect = $("[data-table-views]", root);
    var viewName = $("[data-table-view-name]", root);
    var viewSave = $("[data-table-view-save]", root);
    var viewDelete = $("[data-table-view-delete]", root);
    var columnsRoot = $("[data-table-columns]", root);
    var sortHeaders = $$("th[data-sort]", table);
    var defaultSize = parseInt(table.getAttribute("data-page-size") || "8", 10);
    var stateKey = "sector.server-table." + tableId;
    var viewsKey = "sector.table-views." + tableId;
    var columnsKey = "sector.table-columns." + tableId;
    var state = { page: 1, pageSize: defaultSize, pages: 1, q: "", status: "all", sort: null, dir: 1 };
    var controller = null;
    var sequence = 0;

    function read(key, fallback) {
      try {
        var value = JSON.parse(localStorage.getItem(key) || "null");
        return value == null ? fallback : value;
      } catch {
        return fallback;
      }
    }

    function write(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
    }

    function setLoading(on) {
      if (loading) loading.hidden = !on;
      if (tableWrap) tableWrap.hidden = on;
      if (on && emptyState) emptyState.hidden = true;
      if (root) root.setAttribute("aria-busy", on ? "true" : "false");
    }

    function applySortUI() {
      sortHeaders.forEach(function (th) {
        var active = th.getAttribute("data-sort") === state.sort;
        th.classList.toggle("sort-asc", active && state.dir === 1);
        th.classList.toggle("sort-desc", active && state.dir === -1);
        th.setAttribute("aria-sort", active ? (state.dir === 1 ? "ascending" : "descending") : "none");
      });
    }

    function syncControls() {
      if (search) search.value = state.q;
      if (filter) filter.value = state.status;
      if (sizeSelect) sizeSelect.value = String(state.pageSize);
      applySortUI();
    }

    function persist() {
      var params = new URLSearchParams(window.location.search);
      function setOrDelete(key, value) {
        if (value) params.set(key, value);
        else params.delete(key);
      }
      setOrDelete("q", state.q);
      setOrDelete("status", state.status !== "all" ? state.status : "");
      setOrDelete("sort", state.sort);
      setOrDelete("dir", state.sort ? (state.dir === 1 ? "asc" : "desc") : "");
      setOrDelete("page", state.page > 1 ? String(state.page) : "");
      setOrDelete("size", state.pageSize !== defaultSize ? String(state.pageSize) : "");
      window.history.replaceState(null, "", window.location.pathname + (params.toString() ? "?" + params.toString() : "") + window.location.hash);
      write(stateKey, state);
    }

    function readState() {
      var params = new URLSearchParams(window.location.search);
      var fromUrl = ["q", "status", "sort", "dir", "page", "size"].some(function (key) { return params.has(key); });
      var saved = read(stateKey, null);
      var source = fromUrl ? {
        q: params.get("q") || "",
        status: params.get("status") || "all",
        sort: params.get("sort") || null,
        dir: params.get("dir") || "asc",
        page: params.get("page") || "1",
        size: params.get("size") || String(defaultSize)
      } : saved;

      if (!source) return;
      state.q = source.q || "";
      state.status = source.status || "all";
      state.sort = source.sort || null;
      state.dir = source.dir === "desc" ? -1 : 1;
      state.page = Math.max(1, parseInt(source.page, 10) || 1);
      var size = parseInt(source.size, 10);
      if ([8, 25, 50].indexOf(size) !== -1) state.pageSize = size;
      syncControls();
    }

    function selectedIds() {
      return $$(".row-check:checked", tbody).map(function (box) {
        var row = box.closest("tr");
        return row && row.getAttribute("data-id");
      }).filter(Boolean);
    }

    function updateBulk() {
      if (!bulk) return;
      var ids = selectedIds();
      bulk.classList.toggle("is-visible", ids.length > 0);
      if (bulkCount) bulkCount.textContent = String(ids.length);
      if (checkAll) {
        var rows = $$("tr", tbody);
        var checked = rows.filter(function (row) { return row.classList.contains("is-selected"); }).length;
        checkAll.checked = rows.length > 0 && checked === rows.length;
        checkAll.indeterminate = checked > 0 && checked < rows.length;
      }
    }

    function renderPager(pages) {
      if (!pager) return;
      pages = Math.max(1, pages || 1);
      var html = '<button type="button" data-page="prev" aria-label="Previous page"' +
        (state.page <= 1 ? ' class="is-disabled"' : "") + '><span class="ico" data-icon="chevron-left"></span></button>';

      if (pages <= 7) {
        for (var i = 1; i <= pages; i += 1) {
          html += '<button type="button" data-page="' + i + '"' + (i === state.page ? ' class="is-active"' : "") + ">" + i + "</button>";
        }
      } else {
        var start = Math.max(2, state.page - 1);
        var end = Math.min(pages - 1, state.page + 1);
        html += '<button type="button" data-page="1"' + (state.page === 1 ? ' class="is-active"' : "") + ">1</button>";
        if (state.page > 3) html += '<button type="button" class="is-disabled" tabindex="-1">…</button>';
        for (var p = start; p <= end; p += 1) {
          html += '<button type="button" data-page="' + p + '"' + (p === state.page ? ' class="is-active"' : "") + ">" + p + "</button>";
        }
        if (state.page < pages - 2) html += '<button type="button" class="is-disabled" tabindex="-1">…</button>';
        html += '<button type="button" data-page="' + pages + '"' + (state.page === pages ? ' class="is-active"' : "") + ">" + pages + "</button>";
      }

      html += '<button type="button" data-page="next" aria-label="Next page"' +
        (state.page >= pages ? ' class="is-disabled"' : "") + '><span class="ico" data-icon="chevron-right"></span></button>';
      pager.innerHTML = html;
      if (window.SectorIcons) window.SectorIcons.render(pager);
    }

    function applyColumns() {
      var hidden = read(columnsKey, []);
      if (!Array.isArray(hidden)) hidden = [];
      $$("tr", table).forEach(function (row) {
        Array.prototype.forEach.call(row.children, function (cell, index) {
          cell.hidden = hidden.indexOf(index) !== -1;
        });
      });
    }

    function renderRows(rows, meta) {
      tbody.innerHTML = rows.map(function (item) { return window.SectorData.rowHTML(item); }).join("");
      if (window.SectorIcons) window.SectorIcons.render(tbody);
      applyColumns();

      var total = meta && typeof meta.total === "number" ? meta.total : rows.length;
      var pages = meta && typeof meta.totalPages === "number" ? meta.totalPages : Math.max(1, Math.ceil(total / state.pageSize));
      var from = total ? (state.page - 1) * state.pageSize + 1 : 0;
      var to = Math.min(state.page * state.pageSize, total);

      countEls.forEach(function (el) {
        el.innerHTML = "SHOWING <b>" + from + "–" + to + "</b> OF <b>" + total + "</b>";
      });
      if (emptyState) emptyState.hidden = rows.length !== 0;
      state.pages = pages;
      renderPager(pages);
      updateBulk();
    }

    function load() {
      if (!window.Sector.api) {
        toast("API unavailable", "Load assets/js/api.js before the server table.", "danger");
        return;
      }

      if (controller) controller.abort();
      controller = new AbortController();
      var current = ++sequence;
      setLoading(true);

      window.Sector.api.get(endpoint, {
        page: state.page,
        pageSize: state.pageSize,
        q: state.q,
        status: state.status !== "all" ? state.status : "",
        sort: state.sort || "",
        dir: state.sort ? (state.dir === 1 ? "asc" : "desc") : ""
      }, { signal: controller.signal }).then(function (result) {
        if (current !== sequence) return;
        renderRows(Array.isArray(result.data) ? result.data : [], result.meta);
        persist();
      }).catch(function (error) {
        if (controller.signal.aborted) return;
        if (emptyState) emptyState.hidden = false;
        toast("Table request failed", error.message || "The dataset could not be loaded.", "danger");
      }).finally(function () {
        if (current === sequence) setLoading(false);
      });
    }

    function readViews() {
      var value = read(viewsKey, []);
      return Array.isArray(value) ? value : [];
    }

    function renderViews() {
      if (!viewsSelect) return;
      var views = readViews();
      viewsSelect.innerHTML = '<option value="">SAVED VIEWS</option>' + views.map(function (view, index) {
        return '<option value="' + index + '">' + view.name + "</option>";
      }).join("");
    }

    function saveView() {
      if (!viewSave) return;
      var name = viewName && viewName.value.trim();
      if (!name) {
        toast("View name required", "Enter a name for the saved view.", "warn");
        return;
      }
      var views = readViews().filter(function (view) { return view.name !== name; });
      views.push({ name: name, state: Object.assign({}, state) });
      write(viewsKey, views);
      if (viewName) viewName.value = "";
      renderViews();
      toast("View saved", name + " is available in this browser.", "ok");
    }

    function exportCsv() {
      var rows = $$("tr", tbody);
      if (!rows.length) {
        toast("Nothing to export", "There are no rows on this page.", "warn");
        return;
      }
      var lines = [["ID", "Operator", "Sector", "Amount", "Status", "Timestamp"].join(",")];
      rows.forEach(function (row) {
        var chip = row.querySelector(".chip");
        lines.push([
          row.getAttribute("data-id"), row.getAttribute("data-operator"), row.getAttribute("data-sector"),
          row.getAttribute("data-amount"), chip ? chip.textContent.trim() : row.getAttribute("data-status"),
          row.getAttribute("data-date")
        ].map(function (value) {
          var text = String(value == null ? "" : value);
          return /[",\n\r]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
        }).join(","));
      });
      var url = URL.createObjectURL(new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" }));
      var link = document.createElement("a");
      link.href = url;
      link.download = "sector-" + tableId + "-" + new Date().toISOString().slice(0, 10) + ".csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 0);
      toast("Export ready", rows.length + " row(s) exported as CSV.", "ok");
    }

    readState();
    renderViews();

    if (search) {
      search.addEventListener("input", window.Sector.dom.debounce(function () {
        state.q = search.value.trim();
        state.page = 1;
        load();
      }, 180));
    }
    if (filter) {
      filter.addEventListener("change", function () {
        state.status = filter.value;
        state.page = 1;
        load();
      });
    }
    if (sizeSelect) {
      sizeSelect.addEventListener("change", function () {
        state.pageSize = parseInt(sizeSelect.value, 10) || defaultSize;
        state.page = 1;
        load();
      });
    }
    if (pager) {
      pager.addEventListener("click", function (event) {
        var button = event.target.closest("[data-page]");
        if (!button || button.classList.contains("is-disabled")) return;
        var value = button.getAttribute("data-page");
        if (value === "prev") state.page = Math.max(1, state.page - 1);
        else if (value === "next") state.page = Math.min(state.pages, state.page + 1);
        else state.page = parseInt(value, 10) || 1;
        load();
      });
    }
    sortHeaders.forEach(function (th) {
      th.classList.add("is-sortable");
      th.tabIndex = 0;
      th.addEventListener("click", function () {
        var key = th.getAttribute("data-sort");
        state.dir = state.sort === key ? state.dir * -1 : 1;
        state.sort = key;
        state.page = 1;
        applySortUI();
        load();
      });
      th.addEventListener("keydown", function (event) {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        th.click();
      });
    });
    if (checkAll) {
      checkAll.addEventListener("change", function () {
        $$("tr", tbody).forEach(function (row) {
          row.classList.toggle("is-selected", checkAll.checked);
          var box = row.querySelector(".row-check");
          if (box) box.checked = checkAll.checked;
        });
        updateBulk();
      });
    }
    tbody.addEventListener("change", function (event) {
      var box = event.target.closest(".row-check");
      if (!box) return;
      box.closest("tr").classList.toggle("is-selected", box.checked);
      updateBulk();
    });
    $$("[data-bulk-clear]", root).forEach(function (button) {
      button.addEventListener("click", function () {
        $$(".row-check", tbody).forEach(function (box) { box.checked = false; });
        $$("tr", tbody).forEach(function (row) { row.classList.remove("is-selected"); });
        updateBulk();
      });
    });
    $$("[data-bulk-delete]", root).forEach(function (button) {
      button.addEventListener("click", function () {
        var ids = selectedIds();
        if (!ids.length) return;
        button.disabled = true;
        Promise.all(ids.map(function (id) {
          return window.Sector.api.del(endpoint.replace(/\/$/, "") + "/" + encodeURIComponent(id));
        })).then(function () {
          toast("Records purged", ids.length + " record(s) deleted.", "warn");
          load();
        }).catch(function (error) {
          toast("Delete failed", error.message || "Some records were not deleted.", "danger");
        }).finally(function () {
          button.disabled = false;
        });
      });
    });
    if (exportBtn) exportBtn.addEventListener("click", exportCsv);
    if (viewSave) viewSave.addEventListener("click", saveView);
    if (viewsSelect) {
      viewsSelect.addEventListener("change", function () {
        var view = readViews()[parseInt(viewsSelect.value, 10)];
        if (!view) return;
        Object.assign(state, view.state, { page: 1 });
        syncControls();
        load();
      });
    }
    if (viewDelete) {
      viewDelete.addEventListener("click", function () {
        var index = parseInt(viewsSelect ? viewsSelect.value : "", 10);
        var views = readViews();
        if (isNaN(index) || !views[index]) return;
        views.splice(index, 1);
        write(viewsKey, views);
        renderViews();
      });
    }
    if (columnsRoot) {
      var headers = $$("th", table);
      headers.forEach(function (th, index) {
        var label = document.createElement("label");
        label.className = "check";
        var input = document.createElement("input");
        input.type = "checkbox";
        input.checked = true;
        input.setAttribute("data-column-index", String(index));
        input.setAttribute("aria-label", "Show column " + (th.textContent || index + 1));
        var box = document.createElement("span");
        box.className = "check__box";
        var text = document.createElement("span");
        text.textContent = th.textContent || "Column " + (index + 1);
        label.appendChild(input);
        label.appendChild(box);
        label.appendChild(text);
        columnsRoot.appendChild(label);
      });
      columnsRoot.addEventListener("change", function (event) {
        var input = event.target.closest("[data-column-index]");
        if (!input) return;
        var hidden = read(columnsKey, []);
        if (!Array.isArray(hidden)) hidden = [];
        var index = parseInt(input.getAttribute("data-column-index"), 10);
        if (input.checked) hidden = hidden.filter(function (value) { return value !== index; });
        else if (hidden.indexOf(index) === -1) hidden.push(index);
        write(columnsKey, hidden);
        applyColumns();
      });
    }

    load();
  }


  function initTables() {
    $$("table[data-table]").forEach(function (table) {
      if (table.__cpInit) return;
      table.__cpInit = true;
      if (table.getAttribute("data-table-mode") === "server") {
        initServerTable(table);
        return;
      }
      var root = table.closest("[data-table-wrap]") || table.parentElement;
      var tbody = table.tBodies[0];
      if (!tbody) return;

      var tableId = table.id || table.getAttribute("data-table-name") || "table";
      var stateKey = "sector.table." + tableId;
      var allRows = $$("tr", tbody);
      var originalRows = allRows.slice();
      var search = $("[data-table-search]", root);
      var filter = $("[data-table-filter]", root);
      var sizeSelect = $("[data-table-size]", root);
      var pager = $("[data-table-pager]", root);
      var countEls = $$("[data-table-count]", root);
      var bulk = $("[data-bulk]", root);
      var bulkCount = $("[data-bulk-count]", root);
      var checkAll = $("[data-check-all]", root);
      var loading = $("[data-table-loading]", root);
      var emptyState = $("[data-table-empty]", root);
      var tableWrap = $(".table-wrap", root);
      var exportBtn = $("[data-table-export]");
      var defaultSize = parseInt(table.getAttribute("data-page-size") || "8", 10);
      var pageSize = defaultSize;
      var page = 1;
      var sortKey = null;
      var sortDir = 1;
      var sortHeaders = $$("th[data-sort]", table);

      function compareRows(a, b) {
        var av = a.getAttribute("data-" + sortKey) || "";
        var bv = b.getAttribute("data-" + sortKey) || "";
        var an = parseFloat(av);
        var bn = parseFloat(bv);
        var cmp = (!isNaN(an) && !isNaN(bn)) ? an - bn : String(av).localeCompare(String(bv));
        return cmp * sortDir;
      }

      function getFiltered() {
        var query = search ? search.value.trim().toLowerCase() : "";
        var status = filter ? filter.value : "all";

        var list = allRows.filter(function (row) {
          if (status !== "all" && row.getAttribute("data-status") !== status) return false;
          if (!query) return true;
          return row.textContent.toLowerCase().indexOf(query) !== -1;
        });

        if (sortKey) list.sort(compareRows);
        return list;
      }

      function selected() {
        return allRows.filter(function (row) { return row.classList.contains("is-selected"); });
      }

      function refreshRows() {
        allRows = $$("tr", tbody);
        originalRows = allRows.slice();
      }

      function setLoading(on) {
        if (loading) loading.hidden = !on;
        if (tableWrap) tableWrap.hidden = on;
        if (on && emptyState) emptyState.hidden = true;
        if (root) root.setAttribute("aria-busy", on ? "true" : "false");
      }

      function updateBulk() {
        if (!bulk) return;
        var count = selected().length;
        bulk.classList.toggle("is-visible", count > 0);
        if (bulkCount) bulkCount.textContent = String(count);
        if (checkAll) {
          var shown = allRows.filter(function (row) { return !row.hidden; });
          var checked = shown.filter(function (row) { return row.classList.contains("is-selected"); }).length;
          checkAll.checked = shown.length > 0 && checked === shown.length;
          checkAll.indeterminate = checked > 0 && checked < shown.length;
        }
      }

      function applySortUI() {
        sortHeaders.forEach(function (th) {
          var active = th.getAttribute("data-sort") === sortKey;
          th.classList.toggle("sort-asc", active && sortDir === 1);
          th.classList.toggle("sort-desc", active && sortDir === -1);
          th.setAttribute("aria-sort", active ? (sortDir === 1 ? "ascending" : "descending") : "none");
        });
      }

      function readState() {
        var params = new URLSearchParams(window.location.search);
        var hasUrlState = ["q", "status", "sort", "dir", "page", "size"].some(function (key) {
          return params.has(key);
        });
        var stored = null;

        try {
          stored = JSON.parse(localStorage.getItem(stateKey) || "null");
        } catch {
          stored = null;
        }

        var source = hasUrlState ? {
          q: params.get("q"),
          status: params.get("status"),
          sort: params.get("sort"),
          dir: params.get("dir"),
          page: params.get("page"),
          size: params.get("size")
        } : stored;

        if (!source) return;

        if (source.q && search) search.value = source.q;

        if (source.status && filter) {
          filter.value = source.status;
          if (filter.value !== source.status) filter.value = "all";
        }

        var size = parseInt(source.size, 10);
        if ([8, 25, 50].indexOf(size) !== -1) pageSize = size;
        if (sizeSelect) sizeSelect.value = String(pageSize);

        var keys = sortHeaders.map(function (th) { return th.getAttribute("data-sort"); });
        if (source.sort && keys.indexOf(source.sort) !== -1) {
          sortKey = source.sort;
          sortDir = source.dir === "desc" ? -1 : 1;
        }

        var nextPage = parseInt(source.page, 10);
        if (!isNaN(nextPage) && nextPage > 0) page = nextPage;

        applySortUI();
      }

      function persistState() {
        var params = new URLSearchParams(window.location.search);
        var query = search ? search.value.trim() : "";
        var status = filter ? filter.value : "all";

        function setOrDelete(key, value) {
          if (value) params.set(key, value);
          else params.delete(key);
        }

        setOrDelete("q", query);
        setOrDelete("status", status !== "all" ? status : "");
        setOrDelete("sort", sortKey);
        setOrDelete("dir", sortKey ? (sortDir === 1 ? "asc" : "desc") : "");
        setOrDelete("page", page > 1 ? String(page) : "");
        setOrDelete("size", pageSize !== defaultSize ? String(pageSize) : "");

        var url = window.location.pathname + (params.toString() ? "?" + params.toString() : "") + window.location.hash;
        window.history.replaceState(null, "", url);

        try {
          localStorage.setItem(stateKey, JSON.stringify({
            q: query,
            status: status,
            page: page,
            size: pageSize,
            sort: sortKey,
            dir: sortDir === 1 ? "asc" : "desc"
          }));
        } catch {
          /* storage unavailable */
        }
      }

      function renderPager(pages) {
        if (!pager) return;

        var html = '<button type="button" data-page="prev" aria-label="Previous page"' +
          (page <= 1 ? ' class="is-disabled"' : "") + '><span class="ico" data-icon="chevron-left"></span></button>';

        var items = [];
        if (pages <= 7) {
          for (var i = 1; i <= pages; i++) items.push(i);
        } else {
          items = [1];
          if (page > 3) items.push("…");
          for (var j = Math.max(2, page - 1); j <= Math.min(pages - 1, page + 1); j++) items.push(j);
          if (page < pages - 2) items.push("…");
          items.push(pages);
        }

        items.forEach(function (item) {
          if (item === "…") {
            html += '<button type="button" class="is-disabled" tabindex="-1">…</button>';
          } else {
            html += '<button type="button" data-page="' + item + '"' + (item === page ? ' class="is-active"' : "") + ">" + item + "</button>";
          }
        });

        html += '<button type="button" data-page="next" aria-label="Next page"' +
          (page >= pages ? ' class="is-disabled"' : "") + '><span class="ico" data-icon="chevron-right"></span></button>';

        pager.innerHTML = html;
        if (window.SectorIcons) window.SectorIcons.render(pager);
      }

      function render() {
        var list = getFiltered();
        var pages = Math.max(1, Math.ceil(list.length / pageSize));
        if (page > pages) page = pages;

        var order = sortKey ? allRows.slice().sort(compareRows) : originalRows;
        order.forEach(function (row) { tbody.appendChild(row); });

        allRows.forEach(function (row) {
          row.hidden = true;
          var box = row.querySelector(".row-check");
          if (box) box.checked = row.classList.contains("is-selected");
        });

        var start = (page - 1) * pageSize;
        list.slice(start, start + pageSize).forEach(function (row) {
          row.hidden = false;
        });

        if (countEls.length) {
          var from = list.length ? start + 1 : 0;
          var to = Math.min(start + pageSize, list.length);
          countEls.forEach(function (el) {
            el.innerHTML = "SHOWING <b>" + from + "–" + to + "</b> OF <b>" + list.length + "</b>";
          });
        }

        if (emptyState) emptyState.hidden = list.length !== 0;

        renderPager(pages);
        updateBulk();
        persistState();
      }

      function toggleSort(th) {
        var key = th.getAttribute("data-sort");
        if (sortKey === key) sortDir *= -1;
        else { sortKey = key; sortDir = 1; }

        applySortUI();
        page = 1;
        render();
      }

      function csvCell(value) {
        var text = String(value == null ? "" : value);
        return /[",\n\r]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
      }

      function exportCsv() {
        var rows = selected();
        if (!rows.length) rows = getFiltered();

        if (!rows.length) {
          toast("Nothing to export", "There are no matching records.", "warn");
          return;
        }

        var lines = [["ID", "Operator", "Sector", "Amount", "Status", "Timestamp"].join(",")];

        rows.forEach(function (row) {
          var chip = row.querySelector(".chip");
          lines.push([
            row.getAttribute("data-id"),
            row.getAttribute("data-operator"),
            row.getAttribute("data-sector"),
            row.getAttribute("data-amount"),
            chip ? chip.textContent.trim() : row.getAttribute("data-status"),
            row.getAttribute("data-date")
          ].map(csvCell).join(","));
        });

        var blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
        var url = URL.createObjectURL(blob);
        var link = document.createElement("a");
        link.href = url;
        link.download = "sector-registry-" + new Date().toISOString().slice(0, 10) + ".csv";
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(function () { URL.revokeObjectURL(url); }, 0);

        toast("Export ready", rows.length + " record(s) exported as CSV.", "ok");
      }

      if (search) {
        var onSearch = window.Sector.dom.debounce(function () {
          page = 1;
          render();
        }, 180);

        search.addEventListener("input", onSearch);
      }

      if (filter) {
        filter.addEventListener("change", function () { page = 1; render(); });
      }

      if (sizeSelect) {
        sizeSelect.value = String(pageSize);
        sizeSelect.addEventListener("change", function () {
          var next = parseInt(sizeSelect.value, 10);
          if ([8, 25, 50].indexOf(next) === -1) return;
          pageSize = next;
          page = 1;
          render();
        });
      }

      if (pager) {
        pager.addEventListener("click", function (event) {
          var btn = event.target.closest("[data-page]");
          if (!btn || btn.classList.contains("is-disabled")) return;
          var value = btn.getAttribute("data-page");
          var pages = Math.max(1, Math.ceil(getFiltered().length / pageSize));

          if (value === "prev") page = Math.max(1, page - 1);
          else if (value === "next") page = Math.min(pages, page + 1);
          else page = parseInt(value, 10);

          render();
        });
      }

      sortHeaders.forEach(function (th) {
        th.classList.add("is-sortable");
        th.setAttribute("aria-sort", "none");
        th.tabIndex = 0;

        th.addEventListener("click", function () { toggleSort(th); });
        th.addEventListener("keydown", function (event) {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          toggleSort(th);
        });
      });

      if (checkAll) {
        checkAll.addEventListener("change", function () {
          allRows.forEach(function (row) {
            if (row.hidden) return;
            row.classList.toggle("is-selected", checkAll.checked);
            var box = row.querySelector(".row-check");
            if (box) box.checked = checkAll.checked;
          });
          updateBulk();
        });
      }

      tbody.addEventListener("change", function (event) {
        var box = event.target.closest(".row-check");
        if (!box) return;
        var row = box.closest("tr");
        row.classList.toggle("is-selected", box.checked);
        updateBulk();
      });

      $$("[data-bulk-clear]", root).forEach(function (btn) {
        btn.addEventListener("click", function () {
          allRows.forEach(function (row) {
            row.classList.remove("is-selected");
            var box = row.querySelector(".row-check");
            if (box) box.checked = false;
          });
          updateBulk();
        });
      });

      $$("[data-bulk-delete]", root).forEach(function (btn) {
        btn.addEventListener("click", function () {
          var rows = selected();
          if (!rows.length) return;

          var ids = rows.map(function (row) { return row.getAttribute("data-id"); });
          var removed = window.SectorData && window.SectorData.removeTransactions
            ? window.SectorData.removeTransactions(ids)
            : null;

          if (!removed) {
            rows.forEach(function (row) { row.remove(); });
            refreshRows();
            render();
          }

          toast("Records purged", ids.length + " record(s) removed from the registry.", "warn", {
            actionLabel: "Undo",
            duration: 7000,
            onAction: function () {
              if (removed && window.SectorData.restoreTransactions) {
                window.SectorData.restoreTransactions(removed);
              }
            }
          });
        });
      });

      if (exportBtn) exportBtn.addEventListener("click", exportCsv);

      document.addEventListener("sector:data-loading", function () { setLoading(true); });
      document.addEventListener("sector:data-error", function (event) {
        setLoading(false);
        var status = event.detail && event.detail.status;
        if (status === 403) return;
        toast("Data error", "The dataset could not be loaded.", "danger");
      });
      document.addEventListener("sector:data-rendered", function () {
        if (!table.isConnected) return;
        setLoading(false);
        refreshRows();
        render();
      });

      readState();
      render();
    });
  }

  /* ----------------------------------------------------------
     forms
     ---------------------------------------------------------- */

  function linkFieldError(input) {
    var field = input.closest(".field");
    if (!field) return;

    var error = field.querySelector(".field__error");
    if (!error) return;

    if (!input.id) input.id = "field-" + Math.random().toString(36).slice(2, 8);
    if (!error.id) error.id = input.id + "-error";

    var ids = (input.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean);
    if (ids.indexOf(error.id) === -1) {
      ids.push(error.id);
      input.setAttribute("aria-describedby", ids.join(" "));
    }
  }

  function validateInput(input) {
    var field = input.closest(".field");
    if (!field) return true;

    var value = String(input.value || "").trim();
    var valid = !input.required || value.length > 0;

    if (valid && input.type === "email") {
      valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }

    if (valid && input.pattern && value) {
      try {
        valid = new RegExp("^(?:" + input.pattern + ")$").test(value);
      } catch {
        valid = true;
      }
    }

    field.classList.toggle("is-invalid", !valid);

    if (valid) input.removeAttribute("aria-invalid");
    else input.setAttribute("aria-invalid", "true");

    return valid;
  }

  function markInvalid(form) {
    var first = null;

    $$("[required]", form).forEach(function (input) {
      if (!validateInput(input) && !first) first = input;
    });

    if (first) first.focus();
    return !first;
  }

  function resetForm(form) {
    form.reset();
    form.dataset.dirty = "false";
    form.__idempotencyKey = null;
    clearDraft(form);
    clearFieldErrors(form);
    var progress = $("[data-upload-progress]", form);
    if (progress) progress.hidden = true;
    form.dispatchEvent(new CustomEvent("sector:form-reset", { bubbles: true }));
  }

  var DRAFT_PREFIX = "sector.formDraft.";

  function formKey(form) {
    return DRAFT_PREFIX + (form.id || "form");
  }

  function formFieldName(field) {
    return field.name || field.id;
  }

  function saveDraft(form) {
    if (form.getAttribute("data-draft") !== "true") return;
    var data = {};
    Array.prototype.forEach.call(form.elements, function (field) {
      var name = formFieldName(field);
      if (!name || field.disabled) return;
      if (field.type === "file" || field.type === "password") return;
      if (field.type === "checkbox") data[name] = field.checked;
      else if (field.type === "radio") {
        if (field.checked) data[name] = field.value;
      } else data[name] = field.value;
    });
    try { localStorage.setItem(formKey(form), JSON.stringify(data)); } catch { /* ignore */ }
  }

  function restoreDraft(form) {
    if (form.getAttribute("data-draft") !== "true") return false;
    var data = null;
    try { data = JSON.parse(localStorage.getItem(formKey(form)) || "null"); } catch { data = null; }
    if (!data) return false;

    Object.keys(data).forEach(function (name) {
      var field = form.elements[name];
      if (!field) return;
      if (field.type === "checkbox") field.checked = !!data[name];
      else if (field.type === "radio") {
        var radio = form.querySelector('input[name="' + name + '"][value="' + data[name] + '"]');
        if (radio) radio.checked = true;
      } else field.value = data[name];
    });
    form.dataset.dirty = "true";
    return true;
  }

  function clearDraft(form) {
    try { localStorage.removeItem(formKey(form)); } catch { /* ignore */ }
  }

  function setFieldError(input, message) {
    var field = input.closest(".field");
    if (!field) return false;

    var error = $(".field__error", field);
    if (!error) {
      error = document.createElement("span");
      error.className = "field__error";
      field.appendChild(error);
    }
    if (!error.id) {
      if (!input.id) input.id = "field-" + Math.random().toString(36).slice(2, 8);
      error.id = input.id + "-error";
    }
    error.textContent = message;
    field.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");
    linkFieldError(input);
    return true;
  }

  function clearFieldErrors(form) {
    $$(".field.is-invalid", form).forEach(function (field) { field.classList.remove("is-invalid"); });
    $$("[aria-invalid='true']", form).forEach(function (input) { input.removeAttribute("aria-invalid"); });
    $$(".field__error", form).forEach(function (error) { error.textContent = ""; });
  }

  function formPayload(form) {
    var data = {};
    Array.prototype.forEach.call(form.elements, function (field) {
      var name = formFieldName(field);
      if (!name || field.disabled || field.type === "file" || field.type === "submit") return;
      if (field.type === "checkbox") data[name] = field.checked;
      else if (field.type === "radio") {
        if (field.checked) data[name] = field.value;
      } else data[name] = field.value;
    });
    return data;
  }

  function formMultipart(form) {
    var data = new FormData();
    Array.prototype.forEach.call(form.elements, function (field) {
      var name = formFieldName(field);
      if (!name || field.disabled || field.type === "submit") return;
      if (field.type === "file") {
        if (field.files && field.files[0]) data.append(name, field.files[0], field.files[0].name);
        return;
      }
      if (field.type === "checkbox") data.append(name, field.checked ? "true" : "false");
      else if (field.type === "radio") {
        if (field.checked) data.append(name, field.value);
      } else data.append(name, field.value);
    });
    return data;
  }

  function requestKey(form) {
    if (!form.__idempotencyKey) {
      form.__idempotencyKey = window.crypto && window.crypto.randomUUID
        ? window.crypto.randomUUID()
        : "form-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
    }
    return form.__idempotencyKey;
  }

  function uploadUI(form) {
    var progress = $("[data-upload-progress]", form);
    var percent = $("[data-upload-percent]", form);
    return {
      set: function (value) {
        if (!progress) return;
        progress.hidden = false;
        progress.classList.toggle("is-error", value < 0);
        if (percent) percent.textContent = value < 0 ? "CANCELLED" : value + "%";
        var bar = progress.querySelector("i");
        if (bar) bar.style.width = Math.max(0, value) + "%";
      },
      hide: function () {
        if (progress) progress.hidden = true;
      }
    };
  }

  function finishSubmit(form, ok, error) {
    var btn = form.querySelector('[type="submit"]');
    form.dataset.submitting = "false";
    form.removeAttribute("aria-busy");
    if (btn) {
      btn.disabled = false;
      btn.classList.remove("btn--loading");
    }

    if (ok) {
      form.dataset.dirty = "false";
      form.__idempotencyKey = null;
      clearDraft(form);
      clearFieldErrors(form);
      toast("Record stored", "Operator profile saved to the registry.", "ok");
      form.dispatchEvent(new CustomEvent("sector:saved", { bubbles: true }));
      return;
    }

    if (!error) return;
    if (error.code === "ABORTED") {
      toast("Upload cancelled", "The request was cancelled.", "warn");
      return;
    }

    if (error.status === 422 && error.details) {
      var first = null;
      Object.keys(error.details).forEach(function (key) {
        var field = form.elements[key] || form.querySelector("#" + key);
        if (!field) return;
        var message = Array.isArray(error.details[key]) ? error.details[key][0] : String(error.details[key]);
        if (setFieldError(field, message) && !first) first = field;
      });
      if (first) first.focus();
      toast("Validation failed", "The server rejected some fields.", "danger");
      return;
    }

    toast("Save failed", error.message || "The request failed. Retry the request.", "danger", {
      actionLabel: "Retry",
      duration: 7000,
      onAction: function () { submitForm(form); }
    });
  }

  function submitForm(form) {
    if (form.dataset.submitting === "true") return;

    var btn = form.querySelector('[type="submit"]');
    var endpoint = form.getAttribute("data-endpoint");
    var shouldFail = form.getAttribute("data-demo-fail") === "true";

    form.dataset.submitting = "true";
    form.setAttribute("aria-busy", "true");
    if (btn) {
      btn.disabled = true;
      btn.classList.add("btn--loading");
    }

    if (!endpoint || !window.Sector.api) {
      window.setTimeout(function () {
        if (shouldFail) {
          form.removeAttribute("data-demo-fail");
          finishSubmit(form, false, { message: "The server rejected the record." });
        } else {
          finishSubmit(form, true);
        }
      }, 900);
      return;
    }

    var controller = new AbortController();
    form.__submitAbort = controller;
    var progress = uploadUI(form);
    var file = form.querySelector('input[type="file"]');
    var hasFile = file && file.files && file.files.length;
    var request;

    progress.hide();

    if (hasFile) {
      request = window.Sector.api.upload(endpoint, formMultipart(form), {
        signal: controller.signal,
        idempotencyKey: requestKey(form),
        onProgress: function (event) { progress.set(event.percent); }
      });
    } else {
      request = window.Sector.api.request(endpoint, {
        method: form.getAttribute("data-method") || "POST",
        body: formPayload(form),
        signal: controller.signal,
        headers: { "Idempotency-Key": requestKey(form) }
      });
    }

    request.then(function () {
      progress.hide();
      finishSubmit(form, true);
    }).catch(function (error) {
      progress.set(-1);
      finishSubmit(form, false, error);
    }).finally(function () {
      if (form.__submitAbort === controller) form.__submitAbort = null;
    });
  }


  function initMasks() {
    var card = $("#fCard");
    if (card) {
      card.addEventListener("input", function () {
        var digits = card.value.replace(/\D/g, "").slice(0, 16);
        card.value = digits.replace(/(.{4})/g, "$1 ").trim();
      });
    }

    var expiry = $("#fExp");
    if (expiry) {
      expiry.addEventListener("input", function () {
        var digits = expiry.value.replace(/\D/g, "").slice(0, 4);
        expiry.value = digits.length > 2 ? digits.slice(0, 2) + " / " + digits.slice(2) : digits;
      });
    }

    var cvc = $("#fCvc");
    if (cvc) {
      cvc.addEventListener("input", function () {
        cvc.value = cvc.value.replace(/\D/g, "").slice(0, 4);
      });
    }

    var callsign = $("#fCall");
    if (callsign) {
      callsign.addEventListener("input", function () {
        callsign.value = callsign.value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 16);
      });
    }
  }

  function initDropzones() {
    var MAX_SIZE = 8 * 1024 * 1024;
    var ALLOWED = ["image/png", "image/jpeg", "application/pdf"];

    function formatSize(bytes) {
      if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + " MB";
      if (bytes >= 1024) return Math.round(bytes / 1024) + " KB";
      return bytes + " B";
    }

    $$("[data-dropzone]").forEach(function (zone) {
      var input = zone.querySelector('input[type="file"]');
      var fileBox = zone.querySelector("[data-dropzone-file]");
      var nameEl = zone.querySelector("[data-dropzone-name]");
      var sizeEl = zone.querySelector("[data-dropzone-size]");
      var removeBtn = zone.querySelector("[data-dropzone-remove]");
      var errorEl = zone.querySelector("[data-dropzone-error]");

      if (!input || !fileBox) return;

      function clearError() {
        zone.classList.remove("is-error");
        if (errorEl) errorEl.textContent = "";
      }

      function showError(message) {
        zone.classList.add("is-error");
        if (errorEl) errorEl.textContent = message;
      }

      function clearFile() {
        input.value = "";
        fileBox.hidden = true;
        zone.classList.remove("has-file");
        clearError();
      }

      function setFile(file) {
        if (!file) return;

        if (ALLOWED.indexOf(file.type) === -1) {
          input.value = "";
          showError("Unsupported file type. Use PNG, JPG or PDF.");
          return;
        }

        if (file.size > MAX_SIZE) {
          input.value = "";
          showError("File is too large. Maximum size is 8 MB.");
          return;
        }

        try {
          var transfer = new DataTransfer();
          transfer.items.add(file);
          input.files = transfer.files;
        } catch {
          /* file input assignment is best-effort */
        }

        if (nameEl) nameEl.textContent = file.name;
        if (sizeEl) sizeEl.textContent = formatSize(file.size);
        fileBox.hidden = false;
        zone.classList.add("has-file");
        clearError();
      }

      input.addEventListener("change", function () {
        setFile(input.files && input.files[0]);
      });

      ["dragenter", "dragover"].forEach(function (type) {
        zone.addEventListener(type, function (event) {
          event.preventDefault();
          zone.classList.add("is-dragover");
        });
      });

      zone.addEventListener("dragleave", function (event) {
        if (!zone.contains(event.relatedTarget)) zone.classList.remove("is-dragover");
      });

      zone.addEventListener("drop", function (event) {
        event.preventDefault();
        zone.classList.remove("is-dragover");
        setFile(event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]);
      });

      if (removeBtn) {
        removeBtn.addEventListener("click", function (event) {
          event.preventDefault();
          event.stopPropagation();
          clearFile();
        });
      }

      var form = zone.closest("form");
      if (form) form.addEventListener("sector:form-reset", clearFile);
    });
  }

  function initBioCounters() {
    $$("[data-bio]").forEach(function (area) {
      var field = area.closest(".field");
      var counter = field && field.querySelector("[data-bio-count]");
      if (!counter) return;

      function update() {
        var length = area.value.length;
        counter.textContent = String(length);
        var hint = counter.closest(".field__hint");
        if (hint) hint.classList.toggle("is-near", length > 360);
      }

      area.addEventListener("input", update);
      update();
    });
  }

  function initForms() {
    $$("form[data-validate]").forEach(function (form) {
      if (form.__cpFormsInit) return;
      form.__cpFormsInit = true;
      form.dataset.dirty = "false";
      var autosave = window.Sector.dom.debounce(function () { saveDraft(form); }, 800);

      if (restoreDraft(form)) {
        toast("Draft restored", "Unsaved changes were restored from this browser.", "accent");
      }

      form.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!markInvalid(form)) {
          toast("Validation failed", "Check the highlighted fields and retry.", "danger");
          return;
        }

        submitForm(form);
      });

      form.addEventListener("input", function () {
        form.dataset.dirty = "true";
        autosave();
      });
      form.addEventListener("change", function () {
        form.dataset.dirty = "true";
        autosave();
      });

      $$(".input, .textarea, .select", form).forEach(function (input) {
        linkFieldError(input);

        input.addEventListener("input", function () {
          var field = input.closest(".field");
          if (field) field.classList.remove("is-invalid");
          input.removeAttribute("aria-invalid");
        });

        input.addEventListener("blur", function () {
          if (input.required || input.type === "email" || input.pattern) validateInput(input);
        });
      });

      form.addEventListener("reset", function () {
        form.dataset.dirty = "false";
        clearDraft(form);
        clearFieldErrors(form);
      });

      var cancelUpload = $("[data-upload-cancel]", form);
      if (cancelUpload) {
        cancelUpload.addEventListener("click", function () {
          if (form.__submitAbort) form.__submitAbort.abort();
        });
      }

      var discard = form.querySelector("[data-discard-form]");
      if (discard) {
        discard.addEventListener("click", function () {
          if (form.dataset.dirty !== "true") {
            resetForm(form);
            return;
          }

          var modal = $("#discardModal");
          if (modal && window.Sector && Sector.ui) Sector.ui.openModal(modal, discard);
          else resetForm(form);
        });
      }
    });

    $$("[data-discard-confirm]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var form = $("form[data-validate]");
        if (form) resetForm(form);
      });
    });

    window.addEventListener("beforeunload", function (event) {
      var dirty = $$("form[data-validate]").some(function (form) {
        return form.dataset.dirty === "true" && form.dataset.submitting !== "true";
      });
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = "";
    });

    initMasks();
    initDropzones();
    initBioCounters();

    $$("form[data-demo-login]").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        if (window.Sector.auth && window.Sector.auth.enabled()) return;
        event.preventDefault();
        var btn = form.querySelector('[type="submit"]');
        if (btn) btn.classList.add("btn--loading");

        setTimeout(function () {
          window.location.href = "index.html";
        }, 950);
      });
    });

    $$("[data-password-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var input = document.getElementById(btn.getAttribute("data-password-toggle"));
        if (!input) return;
        var show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.innerHTML = '<span class="ico" data-icon="' + (show ? "eye-off" : "eye") + '"></span>';
        btn.setAttribute("aria-label", show ? "Hide passphrase" : "Show passphrase");
        if (window.SectorIcons) window.SectorIcons.render(btn);
      });
    });
  }

  /* ----------------------------------------------------------
     global search + notifications
     ---------------------------------------------------------- */

  var SEARCH_PAGES = [
    { group: "Pages", title: "Dashboard", meta: "Overview · KPIs, telemetry and incidents", icon: "grid", url: "index.html", keywords: "home overview kpi telemetry stats dashboard" },
    { group: "Pages", title: "Data Registry", meta: "Tables · transactions, filters, CSV export", icon: "table", url: "tables.html", keywords: "tables registry transactions records data csv" },
    { group: "Pages", title: "Signal Analytics", meta: "Charts · line, bar, donut and heatmap", icon: "chart", url: "charts.html", keywords: "charts analytics graphs telemetry reports" },
    { group: "Pages", title: "Activity Log", meta: "Data · audit trail, filters and CSV export", icon: "activity", url: "activity.html", keywords: "activity audit log events history" },
    { group: "Pages", title: "Billing & Invoices", meta: "Data · invoices, statuses and printable documents", icon: "credit-card", url: "invoices.html", keywords: "billing invoices payments finance" },
    { group: "Pages", title: "Calendar", meta: "Data · events, maintenance windows and schedule", icon: "calendar", url: "calendar.html", keywords: "calendar events schedule maintenance" },
    { group: "Pages", title: "Mail", meta: "Data · inbox, threads and compose", icon: "mail", url: "mail.html", keywords: "mail inbox messages compose" },
    { group: "Pages", title: "Board", meta: "Data · tasks, kanban and priorities", icon: "target", url: "board.html", keywords: "board kanban tasks priorities" },
    { group: "Pages", title: "Files", meta: "Data · uploads, files and storage", icon: "file", url: "files.html", keywords: "files uploads storage documents" },
    { group: "Pages", title: "Operator Intake", meta: "Forms · validation, masks and dropzone", icon: "form", url: "forms.html", keywords: "forms operator create validation dropzone" },
    { group: "Pages", title: "Components", meta: "UI kit · buttons, inputs, tabs and overlays", icon: "components", url: "components.html", keywords: "components ui buttons inputs tabs design system" },
    { group: "Pages", title: "Components 2", meta: "Lab · combobox, tags, dates, wizard, tree, virtual list", icon: "layers", url: "components-2.html", keywords: "components advanced combobox tags date picker wizard tree virtual list filter builder" },
    { group: "Pages", title: "Components 3", meta: "Course · article, code blocks, quiz, progress, lessons", icon: "file", url: "components-3.html", keywords: "course article prose code quiz progress lesson module reading" },
    { group: "Pages", title: "Visual Kit", meta: "Elements · 20 motif systems and effects", icon: "scan", url: "elements.html", keywords: "visual kit elements styles motifs effects" },
    { group: "Pages", title: "Operator Profile", meta: "Account · sessions, activity and clearance", icon: "user", url: "profile.html", keywords: "profile account operator sessions clearance" },
    { group: "Pages", title: "Users & Roles", meta: "Account · access, invitations and permissions", icon: "users", url: "users.html", keywords: "users roles access permissions team invite" },
    { group: "Pages", title: "Settings", meta: "Account · profile, security, tokens and theme", icon: "settings", url: "settings.html", keywords: "settings account security api tokens theme preferences" },
    { group: "Pages", title: "Notification Center", meta: "Account · unread, groups and history", icon: "bell", url: "notifications.html", keywords: "notifications alerts inbox unread history" },
    { group: "Pages", title: "Session Login", meta: "Utility · authenticate and lock screen", icon: "lock", url: "login.html", keywords: "login auth session lock sign in" },
    { group: "Pages", title: "Error 404", meta: "Utility · missing route fallback", icon: "alert-triangle", url: "404.html", keywords: "error 404 not found missing page" },
    { group: "Pages", title: "Error 500", meta: "Utility · internal error fallback", icon: "alert-circle", url: "500.html", keywords: "error 500 server fault" },
    { group: "Pages", title: "Page Index", meta: "Utility · every template page", icon: "layers", url: "pages.html", keywords: "page index sitemap all pages directory" }
  ];

  function togglePreference(key, label) {
    prefs[key] = !prefs[key];
    applyPrefs();
    savePrefs();
    if (key === "motion" && window.SectorCharts) {
      $$("canvas[data-chart]").forEach(function (canvas) { window.SectorCharts.render(canvas, false); });
    }
    toast("Preference updated", label + " " + (prefs[key] ? "enabled" : "disabled") + ".", "accent");
  }

  function searchActions() {
    var actions = [
      {
        group: "Actions", title: "Open interface settings", meta: "Accent, scanlines, grid and motion",
        icon: "sliders", keywords: "settings preferences appearance theme interface",
        run: function () { openSettings(); }
      },
      {
        group: "Actions", title: "Mark all notifications read", meta: "Clear the unread badge and counter",
        icon: "bell", keywords: "notifications read badge bell inbox",
        run: function () {
          var unread = window.SectorData && window.SectorData.unreadNotifications
            ? window.SectorData.unreadNotifications()
            : 0;

          if (!unread) {
            toast(
              window.Sector.i18n ? window.Sector.i18n.t("notifications.none") : "All caught up",
              window.Sector.i18n ? window.Sector.i18n.t("notifications.noneBody") : "There are no unread notifications.",
              "ok"
            );
            return;
          }

          window.SectorData.markAllNotificationsRead();
          toast(
            window.Sector.i18n ? window.Sector.i18n.t("notifications.cleared") : "Notifications cleared",
            window.Sector.i18n ? window.Sector.i18n.t("notifications.clearedBody") : "All notifications marked as read.",
            "ok"
          );
        }
      },
      {
        group: "Actions", title: prefs.motion ? "Reduce motion" : "Enable motion",
        meta: "Toggle interface animation", icon: "power",
        keywords: "motion animation reduce accessibility toggle",
        run: function () { togglePreference("motion", "Motion"); }
      },
      {
        group: "Actions", title: prefs.scan ? "Hide scanlines" : "Show scanlines",
        meta: "Toggle the CRT scanline overlay", icon: "scan",
        keywords: "scanlines crt effect toggle display",
        run: function () { togglePreference("scan", "Scanlines"); }
      },
      {
        group: "Actions", title: prefs.grid ? "Hide grid overlay" : "Show grid overlay",
        meta: "Toggle the background grid", icon: "grid",
        keywords: "grid background overlay toggle display",
        run: function () { togglePreference("grid", "Grid overlay"); }
      }
    ];

    ["yellow", "cyan", "red", "green"].forEach(function (name) {
      actions.push({
        group: "Actions", title: "Switch theme to " + name.charAt(0).toUpperCase() + name.slice(1),
        meta: "Accent color preset", icon: "target",
        keywords: "theme accent color " + name,
        run: function () {
          setAccent(name);
          toast("Theme updated", "Accent set to " + name + ".", "accent");
        }
      });
    });

    return actions;
  }

  function entityItems() {
    var data = window.SectorData || {};
    var items = [];

    Object.keys(data.operators || {}).forEach(function (name) {
      var operator = data.operators[name];
      items.push({
        group: "Operators",
        title: name,
        meta: (operator.code || "operator") + " · " + (operator.initials || ""),
        icon: "user",
        url: "tables.html?q=" + encodeURIComponent(name),
        keywords: "operator " + name + " " + (operator.code || "")
      });
    });

    (data.transactions || []).forEach(function (tx) {
      var amount = window.Sector.i18n ? window.Sector.i18n.formatMoney(tx.amount) : tx.amount;
      items.push({
        group: "Transactions",
        title: tx.id,
        meta: tx.operator + " · " + tx.sector + " · " + amount,
        icon: "table",
        url: "tables.html?q=" + encodeURIComponent(tx.id),
        keywords: "transaction " + tx.id + " " + tx.operator + " " + tx.sector + " " + tx.status
      });
    });

    return items;
  }

  function searchItems(includeEntities) {
    var items = SEARCH_PAGES.concat(searchActions());
    return includeEntities === false ? items : items.concat(entityItems());
  }

  function searchStorage(key, fallback) {
    try {
      var value = JSON.parse(localStorage.getItem(key) || "null");
      return value == null ? fallback : value;
    } catch {
      return fallback;
    }
  }

  function saveSearchStorage(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
  }

  function initSearch() {
    var wrapper = $("[data-search]");
    if (!wrapper) return;

    var input = $("input", wrapper);
    var panel = $("[data-search-results]", wrapper);
    if (!input || !panel) return;

    var options = [];
    var active = -1;
    var remoteSequence = 0;
    var remoteController = null;
    var remoteItems = [];
    var remoteError = "";
    var endpoint = SEARCH_CONFIG.endpoint || "/api/search";
    var limit = Number(SEARCH_CONFIG.limit) || 8;
    var minLength = Number(SEARCH_CONFIG.minLength) || 2;
    var remoteEnabled = !!SEARCH_CONFIG.enabled && !!window.Sector.api;

    function close() {
      panel.hidden = true;
      panel.textContent = "";
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
      options = [];
      active = -1;
      remoteError = "";
    }

    function tr(key) {
      return window.Sector.i18n ? window.Sector.i18n.t(key) : key;
    }

    function searchWords(query) {
      return String(query || "").toLowerCase().trim().split(/\s+/).filter(Boolean);
    }

    function saveRecent(query) {
      var value = String(query || "").trim();
      if (value.length < 2) return;
      var list = searchStorage("sector.search.recent", []);
      if (!Array.isArray(list)) list = [];
      list = list.filter(function (item) { return item !== value; });
      list.unshift(value);
      saveSearchStorage("sector.search.recent", list.slice(0, 5));
    }

    function saveRecentPage(item) {
      if (!item || item.group !== "Pages") return;
      var list = searchStorage("sector.search.pages", []);
      if (!Array.isArray(list)) list = [];
      list = list.filter(function (entry) { return entry.url !== item.url; });
      list.unshift({ title: item.title, meta: item.meta, url: item.url, icon: item.icon || "file" });
      saveSearchStorage("sector.search.pages", list.slice(0, 5));
    }

    function pin(query) {
      var value = String(query || "").trim();
      if (value.length < 2) return false;
      var list = searchStorage("sector.search.pinned", []);
      if (!Array.isArray(list)) list = [];
      if (list.indexOf(value) === -1) {
        list.unshift(value);
        saveSearchStorage("sector.search.pinned", list.slice(0, 8));
      }
      return true;
    }

    function localItems(query, includeEntities) {
      var terms = searchWords(query);
      if (!terms.length) return [];

      return searchItems(includeEntities).filter(function (item) {
        var haystack = [item.group, item.title, item.meta, item.keywords].join(" ").toLowerCase();
        return terms.every(function (term) { return haystack.indexOf(term) !== -1; });
      });
    }

    function contextItems() {
      var items = [];
      var pinned = searchStorage("sector.search.pinned", []);
      var pages = searchStorage("sector.search.pages", []);
      var recent = searchStorage("sector.search.recent", []);

      if (Array.isArray(pinned)) {
        pinned.forEach(function (query) {
          items.push({
            group: "Pinned searches", groupKey: "pinned", title: query,
            meta: tr("search.pinnedMeta"), icon: "pin", query: query
          });
        });
      }

      if (Array.isArray(pages)) {
        pages.forEach(function (page) {
          items.push({
            group: "Recent pages", groupKey: "recentPages", title: page.title,
            meta: page.meta, icon: page.icon || "file", url: page.url
          });
        });
      }

      if (Array.isArray(recent)) {
        recent.forEach(function (query) {
          items.push({
            group: "Recent searches", groupKey: "recent", title: query,
            meta: tr("search.recentMeta"), icon: "clock", query: query
          });
        });
      }

      return items;
    }

    function mapRemote(data) {
      var items = [];
      var categories = [
        ["pages", "Pages", "pages", "grid"],
        ["operators", "Operators", "operators", "user"],
        ["transactions", "Transactions", "transactions", "table"]
      ];

      function push(group, groupKey, icon, list) {
        if (!Array.isArray(list)) return;
        if (group !== "Pages" && window.Sector.auth && !window.Sector.auth.can("records:read")) return;

        list.slice(0, limit).forEach(function (raw) {
          var item = typeof raw === "string" ? { title: raw } : raw;
          var url = item.url;
          if (group === "Pages") {
            var page = String(item.page || url || item.title || "").replace(/\.html.*$/, "");
            if (page === "index") page = "dashboard";
            if (window.Sector.auth && !window.Sector.auth.canPage(page)) return;
            if (!url) url = String(item.page || item.title || "").toLowerCase().replace(/\s+/g, "-") + ".html";
          } else if (group === "Operators" && !url) {
            url = "tables.html?q=" + encodeURIComponent(item.name || item.title || "");
          } else if (group === "Transactions" && !url) {
            url = "tables.html?q=" + encodeURIComponent(item.id || item.title || "");
          }
          items.push({
            group: group,
            groupKey: groupKey,
            title: item.title || item.name || item.id || "Result",
            meta: item.meta || item.sector || "",
            icon: item.icon || icon,
            url: url,
            keywords: item.keywords || ""
          });
        });
      }

      if (Array.isArray(data)) {
        data.forEach(function (item) {
          var type = String(item.type || item.group || "pages").toLowerCase();
          var match = categories.filter(function (entry) { return entry[0].indexOf(type) !== -1 || entry[1].toLowerCase().indexOf(type) !== -1; })[0];
          if (match) push(match[1], match[2], match[3], [item]);
        });
      } else if (data && typeof data === "object") {
        categories.forEach(function (entry) { push(entry[1], entry[2], entry[3], data[entry[0]]); });
      }

      return items;
    }

    function setActive(index, scroll) {
      if (!options.length) {
        active = -1;
        return;
      }

      active = (index + options.length) % options.length;

      options.forEach(function (entry, idx) {
        var on = idx === active;
        entry.btn.classList.toggle("is-active", on);
        entry.btn.setAttribute("aria-selected", on ? "true" : "false");
      });

      input.setAttribute("aria-activedescendant", options[active].btn.id);
      if (scroll !== false) options[active].btn.scrollIntoView({ block: "nearest" });
    }

    function run(item) {
      if (item.confirm && !window.confirm(item.confirm)) return;

      var query = input.value.trim();
      if (query) saveRecent(query);

      if (item.query) {
        input.value = item.query;
        input.focus();
        input.dispatchEvent(new Event("input", { bubbles: true }));
        return;
      }

      close();
      input.value = "";
      input.blur();

      if (item.url) {
        saveRecentPage(item);
        window.location.href = item.url;
        return;
      }

      if (item.run) item.run();
    }

    function resultButton(item, index) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "search-result";
      btn.id = "search-option-" + index;
      btn.tabIndex = -1;
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", "false");

      var iconBox = document.createElement("span");
      iconBox.className = "search-result__icon";
      iconBox.innerHTML = '<span class="ico" data-icon="' + item.icon + '"></span>';

      var meta = document.createElement("span");
      meta.className = "search-result__meta";
      var title = document.createElement("strong");
      title.textContent = item.title;
      var sub = document.createElement("small");
      sub.textContent = item.meta;
      meta.appendChild(title);
      meta.appendChild(sub);

      var hint = document.createElement("span");
      hint.className = "search-result__hint";
      hint.textContent = item.query
        ? tr("search.open")
        : (item.run ? tr("search.run") : tr("search.open"));

      btn.appendChild(iconBox);
      btn.appendChild(meta);
      btn.appendChild(hint);
      if (window.SectorIcons) window.SectorIcons.render(btn);

      btn.addEventListener("mousedown", function (event) { event.preventDefault(); });
      btn.addEventListener("click", function () { run(item); });
      btn.addEventListener("mouseenter", function () { setActive(options.indexOf(btn.__entry), false); });
      return btn;
    }

    function render(query, remote, error) {
      var text = String(query || "").trim();
      var items = text
        ? localItems(text, !remoteEnabled).concat(remote || [])
        : contextItems().concat(searchItems(!remoteEnabled));

      panel.textContent = "";
      options = [];
      active = -1;

      if (!items.length && !error) {
        var empty = document.createElement("p");
        empty.className = "search-empty";
        empty.textContent = tr("search.empty");
        panel.appendChild(empty);
        panel.hidden = false;
        input.setAttribute("aria-expanded", "true");
        input.removeAttribute("aria-activedescendant");
        return;
      }

      var group = null;
      var index = 0;

      items.forEach(function (item) {
        if (item.group !== group) {
          group = item.group;
          var heading = document.createElement("div");
          heading.className = "search-group";
          heading.setAttribute("role", "presentation");
          heading.textContent = tr("search.group." + (item.groupKey || group.toLowerCase()));
          panel.appendChild(heading);
        }

        var btn = resultButton(item, index);
        panel.appendChild(btn);
        var entry = { btn: btn, item: item };
        btn.__entry = entry;
        options.push(entry);
        index += 1;
      });

      if (error) {
        var errorNode = document.createElement("p");
        errorNode.className = "search-error";
        errorNode.textContent = tr(error === "offline" ? "search.offline" : "search.error");
        panel.appendChild(errorNode);
      }

      panel.hidden = false;
      input.setAttribute("aria-expanded", "true");
      if (options.length) setActive(0);
      else input.removeAttribute("aria-activedescendant");
    }

    function fetchRemote(query) {
      if (!remoteEnabled || !window.navigator.onLine) {
        remoteItems = [];
        remoteError = window.navigator.onLine ? "" : "offline";
        return Promise.resolve();
      }

      if (remoteController) remoteController.abort();
      remoteController = new AbortController();
      var sequence = ++remoteSequence;

      return window.Sector.api.get(endpoint, {
        q: query,
        limit: limit
      }, { signal: remoteController.signal }).then(function (result) {
        if (sequence !== remoteSequence) return;
        remoteItems = mapRemote(result.data);
        remoteError = "";
      }).catch(function (error) {
        if (remoteController.signal.aborted) return;
        remoteItems = [];
        remoteError = error && error.status === 0 ? "offline" : "error";
      });
    }

    var scheduleRemote = window.Sector.dom.debounce(function () {
      var query = input.value.trim();
      if (query.length < minLength) {
        remoteItems = [];
        remoteError = "";
        render(input.value, [], "");
        return;
      }

      fetchRemote(query).then(function () {
        if (input.value.trim() === query) render(query, remoteItems, remoteError);
      });
    }, Number(SEARCH_CONFIG.debounce) || 180);

    input.addEventListener("input", function () {
      render(input.value, remoteItems, remoteError);
      scheduleRemote();
    });

    input.addEventListener("focus", function () {
      render(input.value, remoteItems, remoteError);
    });

    input.addEventListener("blur", function () {
      window.setTimeout(function () {
        if (!wrapper.contains(document.activeElement)) close();
      }, 120);
    });

    input.addEventListener("keydown", function (event) {
      if (event.altKey && event.key === "Enter") {
        event.preventDefault();
        if (pin(input.value.trim())) {
          toast("Search pinned", "“" + input.value.trim() + "” is saved for later.", "ok");
          render(input.value, remoteItems, remoteError);
        }
        return;
      }

      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (panel.hidden) render(input.value, remoteItems, remoteError);
        else setActive(active + 1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        if (panel.hidden) render(input.value, remoteItems, remoteError);
        else setActive(active - 1);
      } else if (event.key === "Home" && !panel.hidden) {
        event.preventDefault();
        setActive(0);
      } else if (event.key === "End" && !panel.hidden) {
        event.preventDefault();
        setActive(options.length - 1);
      } else if (event.key === "Enter") {
        if (active === -1 && options.length) setActive(0);
        if (options[active]) {
          event.preventDefault();
          run(options[active].item);
        }
      } else if (event.key === "Escape") {
        if (!panel.hidden) {
          event.preventDefault();
          close();
        } else if (input.value) {
          input.value = "";
        }
      }
    });

    document.addEventListener("click", function (event) {
      if (!wrapper.contains(event.target)) close();
    });
  }

  function initNotifications() {
    document.addEventListener("click", function (event) {
      var readAll = event.target.closest("[data-notifications-read-all]");

      if (readAll) {
        event.preventDefault();
        var unread = window.SectorData && window.SectorData.unreadNotifications
          ? window.SectorData.unreadNotifications()
          : 0;

        if (!unread) {
          toast(
            window.Sector.i18n ? window.Sector.i18n.t("notifications.none") : "All caught up",
            window.Sector.i18n ? window.Sector.i18n.t("notifications.noneBody") : "There are no unread notifications.",
            "ok"
          );
          return;
        }

        window.SectorData.markAllNotificationsRead();
        toast(
          window.Sector.i18n ? window.Sector.i18n.t("notifications.cleared") : "Notifications cleared",
          window.Sector.i18n ? window.Sector.i18n.t("notifications.clearedBody") : "All notifications marked as read.",
          "ok"
        );
        return;
      }

      var item = event.target.closest("[data-notification-id]");
      if (!item) return;

      event.preventDefault();
      var id = item.getAttribute("data-notification-id");
      var title = item.querySelector("strong");
      var wasUnread = !item.classList.contains("is-read");

      if (window.SectorData && window.SectorData.markNotificationRead) {
        window.SectorData.markNotificationRead(id);
        if (wasUnread && title) {
          toast(
            window.Sector.i18n ? window.Sector.i18n.t("notifications.readOne") : "Notification read",
            window.Sector.i18n
              ? window.Sector.i18n.t("notifications.readOneBody", { title: title.textContent })
              : title.textContent + " marked as read.",
            "accent"
          );
        }
      }
    });
  }

  /* ----------------------------------------------------------
     live telemetry demo (dashboard)
     ---------------------------------------------------------- */

  function initLiveTelemetry() {
    var toggle = $("[data-live-toggle]");
    var stateEl = $("[data-live-state]");
    var wrap = toggle ? toggle.closest(".live-status") : null;
    var chart = $("#throughputChart");

    if (!toggle && !chart) return;

    var state = {
      on: true,
      timer: 0,
      tickCount: 0,
      revenue: 128430,
      nodes: 1284,
      load: 78,
      flow: 8.42
    };

    function tick() {
      state.tickCount += 1;
      state.revenue += 120 + (state.tickCount % 5) * 60;
      state.nodes = 1280 + (state.tickCount % 9);
      state.load = 76 + (state.tickCount % 7);
      state.flow = 8.42 + (state.tickCount % 4) * 0.03;

      var revenue = $('[data-live-kpi="revenue"]');
      var nodes = $('[data-live-kpi="nodes"]');
      var load = $('[data-live-kpi="load"]');
      var flow = $("[data-live-flow]");

      if (revenue) revenue.textContent = dom.formatMoney(state.revenue);
      if (nodes) nodes.textContent = window.Sector.i18n ? window.Sector.i18n.formatNumber(state.nodes) : String(state.nodes);
      if (load) load.innerHTML = state.load + "<small>%</small>";
      if (flow) flow.innerHTML = state.flow.toFixed(2) + " <small>TB/S</small>";

      var datasets = window.SectorData && window.SectorData.charts;
      if (!chart || !datasets) return;

      var set = datasets[chart.getAttribute("data-set")];
      if (!set || !set.series) return;

      set.series.forEach(function (series, index) {
        var last = series.data.length - 1;
        var delta = (index === 0 ? 2 : -1) + (state.tickCount % 3);
        series.data[last] = Math.max(10, Math.round(series.data[last] + delta));
      });

      document.dispatchEvent(new CustomEvent("sector:data-loaded"));
    }

    function stop() {
      if (state.timer) window.clearInterval(state.timer);
      state.timer = 0;
    }

    function start() {
      stop();
      state.timer = window.setInterval(function () {
        if (!document.hidden) tick();
      }, 4000);
    }

    function setOn(on) {
      state.on = on;
      if (toggle) toggle.setAttribute("aria-pressed", on ? "true" : "false");
      if (stateEl) stateEl.textContent = on ? "LIVE" : "PAUSED";
      if (wrap) wrap.classList.toggle("is-paused", !on);
      if (on) start();
      else stop();
    }

    if (toggle) toggle.addEventListener("click", function () { setOn(!state.on); });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else if (state.on) start();
    });

    window.Sector = window.Sector || {};
    window.Sector.live = {
      tick: tick,
      start: start,
      stop: stop,
      setOn: setOn,
      isLive: function () { return state.on; }
    };

    if (chart && window.SectorData && window.SectorData.charts) start();
  }

  /* ----------------------------------------------------------
     misc demos
     ---------------------------------------------------------- */

  function initMisc() {
    document.addEventListener("click", function (event) {
      var msg = event.target.closest("[data-toast-message]");
      if (msg) {
        toast(
          msg.getAttribute("data-toast-title") || "System notice",
          msg.getAttribute("data-toast-message"),
          msg.getAttribute("data-toast-type") || "ok"
        );
      }

      var loader = event.target.closest("[data-loading-demo]");
      if (loader) {
        loader.classList.add("btn--loading");
        setTimeout(function () { loader.classList.remove("btn--loading"); }, 1300);
      }

      var copy = event.target.closest("[data-copy]");
      if (copy) {
        var text = copy.getAttribute("data-copy");
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            toast("Copied", text + " copied to clipboard.", "accent");
          }, function () {
            toast("Copy", text, "accent");
          });
        } else {
          toast("Copy", text, "accent");
        }
      }
    });

    document.addEventListener("sector:data-forbidden", function () {
      toast("Access denied", "Your role cannot load this dataset.", "danger");
    });

    document.addEventListener("keydown", function (event) {
      var tag = (event.target.tagName || "").toLowerCase();
      var typing = tag === "input" || tag === "textarea" || tag === "select" || event.target.isContentEditable;

      if ((event.key === "/" && !typing) || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k")) {
        var input = $(".search input");
        if (input) {
          event.preventDefault();
          input.focus();
          input.select();
        }
      }
    });
  }

  /* ----------------------------------------------------------
     boot
     ---------------------------------------------------------- */

  function initErrorReporting() {
    window.addEventListener("error", function (event) {
      if (!event.message) return;
      toast("Runtime error", "A demo script failed: " + event.message, "danger");
    });

    window.addEventListener("unhandledrejection", function (event) {
      var reason = event.reason && event.reason.message ? event.reason.message : "Unhandled promise rejection";
      toast("Runtime error", reason, "danger");
    });
  }

  function mount(root) {
    var scope = root || document;
    applyCssVars(scope);
    if (window.SectorIcons) window.SectorIcons.render(scope);
    initTables();
    initForms();
    if (window.Sector.charts && typeof window.Sector.charts.init === "function") {
      window.Sector.charts.init(scope);
    }
    if (window.Sector.i18n) window.Sector.i18n.apply(scope);
    if (window.Sector.auth) window.Sector.auth.applyVisibility(scope);
    scope.dispatchEvent(new CustomEvent("sector:mounted", { bubbles: true, detail: { root: scope } }));
    return scope;
  }

  function unmount(root) {
    var scope = root || document;
    $$("table[data-table]", scope).forEach(function (table) { table.__cpInit = false; });
    $$("form[data-validate]", scope).forEach(function (form) { form.__cpFormsInit = false; });
    $$("canvas[data-chart]", scope).forEach(function (canvas) {
      if (window.Sector.charts && typeof window.Sector.charts.destroy === "function") {
        window.Sector.charts.destroy(canvas);
      }
      canvas.__cpInit = false;
    });
    scope.dispatchEvent(new CustomEvent("sector:destroyed", { bubbles: true, detail: { root: scope } }));
    return scope;
  }

  function applyBrand() {
    var brand = (window.SECTOR_CONFIG && window.SECTOR_CONFIG.brand) || {};

    if (brand.favicon) {
      $$('link[rel="icon"]').forEach(function (link) { link.setAttribute("href", brand.favicon); });
    }

    if (window.Sector && window.Sector.shell) window.Sector.shell.brand = brand;
  }

  function init() {
    loadPrefs();
    applyCssVars(document);
    applyBrand();
    applyPrefs();

    if (window.SectorData) window.SectorData.renderAll();
    if (window.SectorIcons) window.SectorIcons.render();

    initSidebar();
    initSidebarCollapse();
    initSidebarTips();
    initDropdowns();
    initAlerts();
    initTabs();
    initModals();
    initSettings();
    initClock();
    initTables();
    initForms();
    initSearch();
    initNotifications();
    if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
      var hadController = !!navigator.serviceWorker.controller;
      var reloading = false;
      navigator.serviceWorker.addEventListener("controllerchange", function () {
        if (!hadController || reloading) return;
        reloading = true;
        window.location.reload();
      });
      navigator.serviceWorker.register("sw.js").catch(function () { /* offline shell unavailable */ });
    }

    if (window.matchMedia) {
      var scheme = window.matchMedia("(prefers-color-scheme: light)");
      if (scheme.addEventListener) {
        scheme.addEventListener("change", function () {
          if (prefs.theme === "system") applyPrefs();
        });
      }
    }

    initLiveTelemetry();
    initErrorReporting();
    initMisc();
  }

  var Sector = window.Sector = window.Sector || {};
  Sector.ui = {
    init: init,
    openModal: openModal,
    closeModal: closeModal,
    openSettings: openSettings,
    closeSettings: closeSettings,
    setAccent: setAccent,
    applyPrefs: applyPrefs,
    applyCssVars: applyCssVars,
    initTables: initTables,
    mount: mount,
    unmount: unmount
  };
  Sector.mount = mount;
  Sector.unmount = unmount;
  Sector.toast = toast;
  Sector.prefs = Sector.prefs || {};
  Sector.prefs.key = PREF_KEY;
  Sector.prefs.get = function () { return Object.assign({}, prefs); };
  Sector.prefs.setAccent = setAccent;
  window.sectorToast = toast;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
