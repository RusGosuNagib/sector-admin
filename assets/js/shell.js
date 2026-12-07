/* ============================================================
   Sector UI :: shared app shell
   Light-DOM web components: sidebar, topbar, settings, footer.
   ============================================================ */

(function () {
  "use strict";

  var VERSION = "1.0.7";

  var NAV = [
    {
      label: "Overview",
      num: "01",
      items: [
        { page: "dashboard", href: "index.html", icon: "grid", label: "Dashboard", tag: "LIVE" }
      ]
    },
    {
      label: "Data",
      num: "02",
      items: [
        { page: "tables", href: "tables.html", icon: "table", label: "Tables" },
        { page: "charts", href: "charts.html", icon: "chart", label: "Charts" },
        { page: "activity", href: "activity.html", icon: "activity", label: "Activity" },
        { page: "billing", href: "invoices.html", icon: "credit-card", label: "Billing" },
        { page: "calendar", href: "calendar.html", icon: "calendar", label: "Calendar" },
        { page: "mail", href: "mail.html", icon: "mail", label: "Mail" },
        { page: "board", href: "board.html", icon: "target", label: "Board" },
        { page: "files", href: "files.html", icon: "file", label: "Files" }
      ]
    },
    {
      label: "Interface",
      num: "03",
      items: [
        { page: "forms", href: "forms.html", icon: "form", label: "Forms" },
        { page: "components", href: "components.html", icon: "components", label: "Components" },
        { page: "components2", href: "components-2.html", icon: "layers", label: "Components 2" },
        { page: "components3", href: "components-3.html", icon: "file", label: "Components 3" },
        { page: "visual", href: "elements.html", icon: "scan", label: "Visual Kit" }
      ]
    },
    {
      label: "Account",
      num: "04",
      items: [
        { page: "profile", href: "profile.html", icon: "user", label: "Profile" },
        { page: "users", href: "users.html", icon: "users", label: "Users" },
        { page: "settings", href: "settings.html", icon: "settings", label: "Settings" },
        { page: "notifications", href: "notifications.html", icon: "bell", label: "Notifications" }
      ]
    },
    {
      label: "Utility",
      num: "05",
      items: [
        { page: "pages", href: "pages.html", icon: "layers", label: "Page index" },
        { page: "login", href: "login.html", icon: "lock", label: "Login" },
        { page: "404", href: "404.html", icon: "alert-triangle", label: "Error 404" },
        { page: "500", href: "500.html", icon: "alert-circle", label: "Error 500" }
      ]
    }
  ];

  function icon(name) {
    return '<span class="ico" data-icon="' + name + '"></span>';
  }

  function renderIcons(root) {
    if (window.SectorIcons) window.SectorIcons.render(root || document);
  }

  function tr(key, vars) {
    return window.Sector.i18n ? window.Sector.i18n.t(key, vars) : key;
  }

  function relativeTime(value, fallback) {
    if (!window.Sector.i18n || !value) return fallback || "";
    return window.Sector.i18n.formatRelativeTime(value);
  }

  function navHTML(page) {
    return NAV.map(function (group) {
      var links = group.items.map(function (item) {
        var active = item.page === page;
        return (
          '<a class="nav-link' + (active ? " is-active" : "") + '" href="' + item.href + '"' +
          (active ? ' aria-current="page"' : "") + ' data-side-label="' + item.label + '">' +
          icon(item.icon) + '<span class="nav-link__text" data-i18n="nav.' + item.page + '">' + item.label + "</span>" +
          (item.tag ? '<span class="nav-link__tag">' + item.tag + "</span>" : "") +
          "</a>"
        );
      }).join("");

      return (
        '<div class="nav-group"><p class="nav-label"><span data-i18n="nav.group.' + group.label.toLowerCase() + '">' + group.label +
        '</span><span>' + group.num + "</span></p>" + links + "</div>"
      );
    }).join("");
  }

  function sidebarHTML(page) {
    var brand = (window.SECTOR_CONFIG && window.SECTOR_CONFIG.brand) || {};
    var name = brand.name || "SECTOR";
    var subtitle = brand.subtitle || "ADMIN SYSTEM";
    var version = brand.version || VERSION;
    var start = brand.startUrl || "index.html";
    var mark = brand.logo
      ? '<img class="brand__img" src="' + brand.logo + '" alt="">'
      : '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" aria-hidden="true">' +
          '<path d="M20 2.5 35.5 11.5v17L20 37.5 4.5 28.5v-17L20 2.5Z" stroke-width="1.4"/>' +
          '<path d="M27 14H16v6h8v6H14" stroke-width="2.8" stroke-linejoin="miter" stroke-linecap="square"/>' +
          '<path d="M20 8v4M20 28v4" stroke-width="1" opacity=".35"/>' +
        "</svg>";

    return (
      '<aside class="sidebar" id="sidebar" aria-label="Primary sidebar">' +
        '<a class="brand" href="' + start + '">' +
          '<span class="brand__mark">' + mark + "</span>" +
          '<span class="brand__text"><strong>' + name + "</strong><small>" + subtitle + "</small></span>" +
          '<span class="brand__ver">V' + version + "</span>" +
        "</a>" +
        '<div class="sidebar__scroll"><nav class="nav" aria-label="Main navigation">' + navHTML(page) + "</nav></div>" +
        '<div class="sidebar__foot">' +
          '<button class="sidebar__collapse" type="button" data-sidebar-collapse aria-controls="sidebar" aria-expanded="true" aria-label="Collapse sidebar">' +
            '<span class="ico" data-icon="chevron-left"></span>' +
            '<span class="sidebar__collapse-text">Collapse sidebar</span>' +
          "</button>" +
          '<div class="side-user">' +
            '<span class="avatar">KV</span>' +
            '<span class="side-user__meta"><strong data-auth-name>K. VOSS</strong><small data-auth-role>OPERATOR · LVL 05</small></span>' +
            '<a href="login.html" class="icon-btn icon-btn--sm" data-tip="Terminate session" aria-label="Log out" data-logout>' + icon("logout") + "</a>" +
          "</div>" +
          '<p class="sidebar__meta"><span>BUILD ' + VERSION + "</span><span>SECURE</span></p>" +
        "</div>" +
      "</aside>" +
      '<div class="sidebar-backdrop" data-sidebar-close></div>'
    );
  }

  function notificationsHTML(items) {
    return items.map(function (item) {
      var tone = item.tone ? " notif__icon--" + item.tone : "";
      var unread = !item.read;
      return (
        '<a class="notif ' + (unread ? "is-unread" : "is-read") + '" href="#" data-notification-id="' + item.id + '">' +
          '<span class="notif__icon' + tone + '">' + icon(item.icon) + "</span>" +
          '<div class="notif__body"><strong>' + item.title + "</strong><p>" + item.text + "</p><time>" + relativeTime(item.at, item.time) + "</time></div>" +
          (unread ? '<span class="notif__unread" aria-label="Unread"></span>' : "") +
        "</a>"
      );
    }).join("");
  }

  function notificationState() {
    var items = (window.SectorData && window.SectorData.notifications) || [];
    return {
      items: items,
      unread: items.filter(function (item) { return !item.read; }).length,
      total: (window.SectorData && window.SectorData.notificationTotal) || 128
    };
  }

  function renderNotifications() {
    var state = notificationState();

    document.querySelectorAll("[data-notifications-list]").forEach(function (list) {
      list.innerHTML = notificationsHTML(state.items);
      renderIcons(list);
    });

    document.querySelectorAll("[data-notifications-count]").forEach(function (el) {
      el.textContent = state.unread + " / " + state.total;
    });

    document.querySelectorAll("[data-notifications-badge]").forEach(function (el) {
      el.hidden = state.unread === 0;
    });
  }

  function topbarHTML() {
    return (
      '<header class="topbar">' +
        '<button type="button" class="icon-btn topbar__burger" data-sidebar-toggle aria-label="Open navigation" aria-expanded="false" aria-controls="sidebar">' + icon("menu") + "</button>" +
        '<div class="search" data-search>' +
          icon("search") +
          '<input type="search" placeholder="' + tr("search.placeholder") + '" aria-label="Search pages and actions" role="combobox" aria-expanded="false" aria-controls="globalSearchResults" aria-autocomplete="list" autocomplete="off">' +
          "<kbd>⌘K</kbd>" +
          '<div class="search-results" id="globalSearchResults" role="listbox" aria-label="Search results" data-search-results hidden></div>' +
        "</div>" +
        '<div class="topbar__spacer"></div>' +
        '<div class="sys-pill"><span class="led"></span> SYSTEM ONLINE <span class="sys-pill__sep"></span> <span class="dim">UPTIME 99.98%</span></div>' +
        '<div class="clock"><strong data-clock>00:00:00</strong><span data-date>---</span></div>' +
        '<div class="dropdown dropdown--notifications" data-dropdown>' +
          '<button type="button" class="icon-btn" data-dropdown-toggle aria-label="Notifications" aria-haspopup="true" aria-expanded="false">' +
            icon("bell") + '<span class="dot-alert" data-notifications-badge></span>' +
          "</button>" +
          '<div class="dropdown__panel">' +
            '<div class="dropdown__head"><span>' + tr("notifications.title") + '</span><button type="button" class="dropdown__link" data-notifications-read-all>' + tr("notifications.markAll") + '</button></div>' +
            '<div data-notifications-list>' + notificationsHTML(notificationState().items) + "</div>" +
            '<div class="dropdown__head"><a href="#">' + tr("notifications.viewAll") + '</a><span data-notifications-count></span></div>' +
          "</div>" +
        "</div>" +
        '<button type="button" class="icon-btn" data-settings-open aria-label="Interface settings" aria-expanded="false" aria-controls="settings">' + icon("sliders") + "</button>" +
        '<div class="dropdown dropdown--user" data-dropdown>' +
          '<button type="button" class="user-chip" data-dropdown-toggle aria-haspopup="true" aria-expanded="false">' +
            '<span class="avatar avatar--sm">KV</span>' +
            '<span class="user-chip__meta"><strong data-auth-name>K. VOSS</strong><small data-auth-role>ADMIN</small></span>' +
            icon("chevron-down") +
          "</button>" +
          '<div class="dropdown__panel dropdown__panel--sm">' +
            '<a class="dropdown__item" href="profile.html">' + icon("user") + "Operator profile</a>" +
            '<a class="dropdown__item" href="forms.html">' + icon("settings") + "Preferences</a>" +
            '<a class="dropdown__item" href="login.html">' + icon("lock") + "Lock screen</a>" +
            '<div class="dropdown__sep"></div>' +
            '<a class="dropdown__item dropdown__item--danger" href="login.html" data-logout>' + icon("logout") + "Log out</a>" +
          "</div>" +
        "</div>" +
      "</header>"
    );
  }

  function footerHTML() {
    return (
      '<footer class="foot">' +
        "<span>SECTOR UI // INDUSTRIAL ADMIN INTERFACE</span>" +
        "<span>BUILD " + VERSION + ' · <a href="pages.html">PAGE INDEX</a> · <a href="components.html">UI KIT</a> · <a href="login.html">SESSION</a></span>' +
      "</footer>"
    );
  }

  function settingsHTML() {
    return (
      '<aside class="settings" id="settings" role="dialog" aria-modal="true" aria-labelledby="settingsTitle" aria-hidden="true" inert>' +
        '<div class="settings__head">' +
          '<div><p class="eyebrow eyebrow--accent" data-i18n="settings.eyebrow">INTERFACE</p><h2 id="settingsTitle" data-i18n="settings.title">Appearance</h2></div>' +
          '<button type="button" class="icon-btn" data-settings-close aria-label="Close settings">' + icon("close") + "</button>" +
        "</div>" +
        '<div class="settings__body">' +
          '<div class="settings__group">' +
            '<p class="field__label" data-i18n="settings.accent">ACCENT SIGNAL</p>' +
            '<div class="swatches">' +
              '<button class="swatch" type="button" data-var="--sw:#ffc400" data-accent-set="yellow" aria-label="Yellow accent"></button>' +
              '<button class="swatch" type="button" data-var="--sw:#28e0ff" data-accent-set="cyan" aria-label="Cyan accent"></button>' +
              '<button class="swatch" type="button" data-var="--sw:#ff2e46" data-accent-set="red" aria-label="Red accent"></button>' +
              '<button class="swatch" type="button" data-var="--sw:#a8ff3e" data-accent-set="green" aria-label="Green accent"></button>' +
            "</div>" +
            '<label class="custom-accent" for="customAccentDrawer"><span>Custom accent</span><input type="color" id="customAccentDrawer" data-accent-custom value="#ffc400"></label>' +
          "</div>" +
          '<div class="settings__group">' +
            '<p class="field__label" data-i18n="settings.density">DENSITY</p>' +
            '<div class="segmented segmented--full">' +
              '<button type="button" data-density-set="comfortable" class="is-active" data-i18n="settings.comfortable">COMFORTABLE</button>' +
              '<button type="button" data-density-set="compact" data-i18n="settings.compact">COMPACT</button>' +
            "</div>" +
          "</div>" +
          '<div class="settings__group">' +
            '<p class="field__label" data-i18n="settings.theme">THEME</p>' +
            '<div class="segmented segmented--full">' +
              '<button type="button" data-theme-set="system">SYSTEM</button>' +
              '<button type="button" data-theme-set="dark">DARK</button>' +
              '<button type="button" data-theme-set="light">LIGHT</button>' +
            "</div>" +
          "</div>" +
          '<div class="settings__group">' +
            '<p class="field__label" data-i18n="settings.language">LANGUAGE</p>' +
            '<div class="segmented segmented--full">' +
              '<button type="button" data-locale-set="en">EN</button>' +
              '<button type="button" data-locale-set="ru">RU</button>' +
            "</div>" +
          "</div>" +
          '<div class="settings__group">' +
            '<p class="field__label" data-i18n="settings.filters">DISPLAY FILTERS</p>' +
            '<label class="settings__row"><span data-i18n="settings.scan">Scanline overlay</span><span class="switch"><input type="checkbox" data-fx="scan" checked><span class="switch__track"></span></span></label>' +
            '<label class="settings__row"><span data-i18n="settings.grid">Background grid</span><span class="switch"><input type="checkbox" data-fx="grid" checked><span class="switch__track"></span></span></label>' +
            '<label class="settings__row"><span data-i18n="settings.motion">Interface motion</span><span class="switch"><input type="checkbox" data-fx="motion" checked><span class="switch__track"></span></span></label>' +
          "</div>" +
          '<p class="settings__note" data-i18n="settings.note">Appearance is stored locally in your browser. Charts and accents update instantly.</p>' +
          '<button type="button" class="settings__reset" data-prefs-reset>Reset to defaults</button>' +
        "</div>" +
      "</aside>" +
      '<div class="settings-backdrop" data-settings-close></div>'
    );
  }

  function define(name, render) {
    if (!window.customElements || customElements.get(name)) return;

    customElements.define(name, class extends HTMLElement {
      connectedCallback() {
        if (this.getAttribute("data-ready") === "true") return;
        this.innerHTML = render();
        this.setAttribute("data-ready", "true");
        renderIcons(this);
      }
    });
  }

  define("sector-sidebar", function () {
    return sidebarHTML(document.body.dataset.page || "");
  });

  define("sector-topbar", topbarHTML);
  define("sector-settings", settingsHTML);
  define("sector-footer", footerHTML);

  var Sector = window.Sector = window.Sector || {};
  /** @type {{version: string, nav: Array<object>, components: string[]}} */
  Sector.shell = {
    version: VERSION,
    nav: NAV,
    components: ["sector-sidebar", "sector-topbar", "sector-settings", "sector-footer"],
    brand: (window.SECTOR_CONFIG && window.SECTOR_CONFIG.brand) || {},
    renderNotifications: renderNotifications
  };

  document.addEventListener("sector:notifications", renderNotifications);
  if (window.Sector.i18n) window.Sector.i18n.apply(document);
  if (window.Sector.auth) window.Sector.auth.applyVisibility(document);
  renderNotifications();
})();
