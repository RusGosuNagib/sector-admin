/* ============================================================
   Sector UI :: authentication, sessions and RBAC
   Disabled by default; enable through SECTOR_CONFIG.auth.
   ============================================================ */

(function () {
  "use strict";

  var Sector = window.Sector = window.Sector || {};
  var config = window.SECTOR_CONFIG || {};
  var options = config.auth || {};
  var STORAGE_KEY = "sector.auth.session";
  var enabled = !!options.enabled;
  var ttl = Number(options.ttl) || 30 * 60 * 1000;

  var ROLES = {
    admin: {
      label: "ADMINISTRATOR",
      pages: ["*"],
      permissions: ["*"]
    },
    supervisor: {
      label: "SUPERVISOR",
      pages: ["dashboard", "tables", "charts", "activity", "forms", "components", "visual", "profile", "settings", "notifications"],
      permissions: ["records:read", "records:write", "records:delete", "notifications:manage", "settings:read", "settings:write"]
    },
    operator: {
      label: "OPERATOR",
      pages: ["dashboard", "tables", "charts", "activity", "forms", "profile", "notifications", "components", "visual"],
      permissions: ["records:read", "records:write", "notifications:manage"]
    },
    viewer: {
      label: "VIEWER",
      pages: ["dashboard", "tables", "charts", "profile", "components", "visual"],
      permissions: ["records:read"]
    }
  };

  var state = {
    session: null,
    timer: 0
  };

  function storage() {
    try {
      return options.persist ? window.localStorage : window.sessionStorage;
    } catch {
      return null;
    }
  }

  function readStored() {
    var store = storage();
    if (!store) return null;
    try {
      return JSON.parse(store.getItem(STORAGE_KEY) || "null");
    } catch {
      return null;
    }
  }

  function writeStored(session) {
    var store = storage();
    if (!store) return;
    try {
      if (session) store.setItem(STORAGE_KEY, JSON.stringify(session));
      else store.removeItem(STORAGE_KEY);
    } catch {
      /* storage unavailable */
    }
  }

  function normalizeSession(raw, fallbackRole) {
    if (!raw) return null;
    var role = raw.role || raw.user && raw.user.role || fallbackRole || "viewer";
    if (!ROLES[role]) role = "viewer";

    return {
      token: raw.token || raw.accessToken || "",
      user: Object.assign(
        { name: "K. VOSS", initials: "KV" },
        raw.user || {},
        { role: role }
      ),
      role: role,
      expiresAt: raw.expiresAt || (Date.now() + (Number(raw.expiresIn) ? Number(raw.expiresIn) * 1000 : ttl))
    };
  }

  function isAuthenticated() {
    if (!enabled) return true;
    var session = state.session || readStored();
    if (!session) return false;
    if (session.expiresAt && session.expiresAt <= Date.now()) {
      clearSession();
      return false;
    }
    state.session = session;
    if (session.token && window.Sector.api) window.Sector.api.setToken(session.token);
    return true;
  }

  function pageName() {
    return (document.body && document.body.dataset.page) || "";
  }

  function currentRole() {
    return state.session ? state.session.role : null;
  }

  function can(permission) {
    if (!enabled) return true;
    if (!isAuthenticated()) return false;
    var role = ROLES[currentRole()];
    if (!role) return false;
    return role.permissions.indexOf("*") !== -1 || role.permissions.indexOf(permission) !== -1;
  }

  function canPage(page) {
    if (!enabled) return true;
    if (!isAuthenticated()) return false;
    var role = ROLES[currentRole()];
    if (!role) return false;
    return role.pages.indexOf("*") !== -1 || role.pages.indexOf(page) !== -1;
  }

  function csrfToken() {
    var meta = document.querySelector('meta[name="csrf-token"]');
    if (meta && meta.content) return meta.content;

    var match = document.cookie.match(/(?:^|;\s*)csrf_token=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : "";
  }

  function loginUrl() {
    var next = window.location.pathname.split("/").pop() + window.location.search;
    return "login.html?next=" + encodeURIComponent(next);
  }

  function redirectToLogin() {
    if (pageName() === "login") return;
    window.location.replace(loginUrl());
  }

  function clearSession() {
    state.session = null;
    writeStored(null);
    if (window.Sector.api) window.Sector.api.setToken(null);
    if (state.timer) window.clearInterval(state.timer);
    state.timer = 0;
  }

  function scheduleExpiry() {
    if (state.timer) window.clearInterval(state.timer);
    if (!enabled || !state.session) return;

    state.timer = window.setInterval(function () {
      if (!state.session) return;
      if (state.session.expiresAt <= Date.now()) {
        clearSession();
        document.dispatchEvent(new CustomEvent("sector:auth-expired"));
        if (window.Sector.toast) window.Sector.toast("Session expired", "Sign in again to continue.", "warn");
        redirectToLogin();
      }
    }, 30000);
  }

  function setSession(raw, role) {
    state.session = normalizeSession(raw, role);
    writeStored(state.session);
    if (window.Sector.api) window.Sector.api.setToken(state.session.token);
    scheduleExpiry();
    return state.session;
  }

  function demoLogin(credentials) {
    return new Promise(function (resolve, reject) {
      window.setTimeout(function () {
        if (!credentials || !credentials.operator || !credentials.passphrase) {
          reject(new Error("Operator ID and passphrase are required."));
          return;
        }

        var role = credentials.role || options.role || "admin";
        resolve({
          token: "demo." + Date.now().toString(36),
          user: { name: options.userName || "K. VOSS", initials: "KV", role: role },
          role: role
        });
      }, 450);
    });
  }

  /**
   * Authenticate with the configured endpoint or the bundled demo adapter.
   * @param {{operator?: string, passphrase?: string, role?: string}} credentials
   * @returns {Promise<object>}
   */
  function login(credentials) {
    var request = options.loginUrl && window.Sector.api
      ? window.Sector.api.post(options.loginUrl, credentials).then(function (result) { return result.data; })
      : demoLogin(credentials);

    return request.then(function (raw) {
      var session = setSession(raw, credentials && credentials.role);
      document.dispatchEvent(new CustomEvent("sector:auth-changed", { detail: { authenticated: true, session: session } }));
      return session;
    });
  }

  function refresh() {
    if (!enabled) return Promise.resolve(state.session);

    var request = options.refreshUrl && window.Sector.api
      ? window.Sector.api.post(options.refreshUrl, {}).then(function (result) { return result.data; })
      : Promise.resolve(null);

    return request.then(function (raw) {
      if (raw) return setSession(raw);
      if (!state.session) return null;
      state.session.expiresAt = Date.now() + ttl;
      writeStored(state.session);
      scheduleExpiry();
      return state.session;
    });
  }

  function logout(redirect) {
    var request = options.logoutUrl && window.Sector.api
      ? window.Sector.api.post(options.logoutUrl, {}).catch(function () { return null; })
      : Promise.resolve(null);

    return request.then(function () {
      clearSession();
      document.dispatchEvent(new CustomEvent("sector:auth-changed", { detail: { authenticated: false } }));
      if (redirect !== false) window.location.replace("login.html");
    });
  }

  function hide(element) {
    element.hidden = true;
    element.setAttribute("aria-hidden", "true");
  }

  function applyVisibility(root) {
    if (!enabled) return;
    var scope = root || document;
    var role = currentRole();

    scope.querySelectorAll("[data-requires-role]").forEach(function (el) {
      var allowed = (el.getAttribute("data-requires-role") || "").split(/[,\s]+/).filter(Boolean);
      if (role && allowed.indexOf(role) !== -1) return;
      hide(el);
    });

    scope.querySelectorAll("[data-requires-permission]").forEach(function (el) {
      if (can(el.getAttribute("data-requires-permission"))) {
        el.hidden = false;
        el.removeAttribute("aria-hidden");
      } else {
        hide(el);
      }
    });

    if (role) {
      scope.querySelectorAll(".nav-link").forEach(function (link) {
        var href = (link.getAttribute("href") || "").replace(/\.html.*$/, "");
        if (href === "index") href = "dashboard";
        if (!canPage(href)) hide(link);
      });
    }

    scope.querySelectorAll("[data-auth-name]").forEach(function (el) {
      if (state.session) el.textContent = state.session.user.name || "OPERATOR";
    });
    scope.querySelectorAll("[data-auth-role]").forEach(function (el) {
      if (state.session) el.textContent = (ROLES[state.session.role] || ROLES.viewer).label;
    });
  }

  function safeNext() {
    var next = new URLSearchParams(window.location.search).get("next");
    if (!next || !/^[a-z0-9._/-]+$/i.test(next) || next.indexOf("//") !== -1) return "index.html";
    return next;
  }

  function initLoginForm() {
    var form = document.querySelector("[data-demo-login]");
    if (!form || !enabled) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      event.stopImmediatePropagation();

      var button = form.querySelector('[type="submit"]');
      if (button) button.classList.add("btn--loading");

      login({
        operator: form.elements.operator ? form.elements.operator.value.trim() : "",
        passphrase: form.elements.passphrase ? form.elements.passphrase.value : "",
        role: options.role || "admin"
      }).then(function () {
        window.location.assign(safeNext());
      }).catch(function (error) {
        if (button) button.classList.remove("btn--loading");
        if (window.Sector.toast) window.Sector.toast("Login failed", error.message || "Invalid credentials.", "danger");
      });
    });
  }

  function bindLogout(root) {
    (root || document).addEventListener("click", function (event) {
      var trigger = event.target.closest("[data-logout]");
      if (!trigger || !enabled) return;
      event.preventDefault();
      event.stopPropagation();
      logout();
    });
  }

  function guard() {
    if (!enabled) return true;
    var page = pageName();
    var publicPages = ["login", "register", "forgot", "reset", "lock", "404", "500", "blank", "offline"];
    if (publicPages.indexOf(page) !== -1) {
      if (page === "login" && isAuthenticated()) window.location.replace(safeNext());
      return true;
    }

    if (!isAuthenticated()) {
      redirectToLogin();
      return false;
    }

    if (!canPage(page)) {
      document.dispatchEvent(new CustomEvent("sector:auth-forbidden", { detail: { page: page } }));
      if (window.Sector.toast) window.Sector.toast("Access denied", "Your role cannot open this page.", "danger");
      window.setTimeout(function () { window.location.replace("index.html"); }, 50);
      return false;
    }

    return true;
  }

  function init() {
    var stored = readStored();
    if (stored) normalizeSession(stored);
    guard();
    initLoginForm();
    bindLogout(document);
    applyVisibility(document);

    document.addEventListener("sector:auth-changed", function () { applyVisibility(document); });
    document.addEventListener("sector:auth-expired", function () { clearSession(); });
    window.addEventListener("storage", function (event) {
      if (event.key !== STORAGE_KEY) return;
      state.session = readStored();
      if (!state.session) redirectToLogin();
    });
  }

  var api = {
    enabled: function () { return enabled; },
    login: login,
    logout: logout,
    refresh: refresh,
    isAuthenticated: isAuthenticated,
    session: function () { return state.session; },
    role: currentRole,
    roles: ROLES,
    can: can,
    canPage: canPage,
    csrfToken: csrfToken,
    applyVisibility: applyVisibility,
    guard: guard,
    configure: function (next) {
      options = Object.assign({}, options, next || {});
      enabled = !!options.enabled;
      ttl = Number(options.ttl) || ttl;
      return api;
    }
  };

  Sector.auth = api;
  window.SectorAuth = api;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
