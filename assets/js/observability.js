/* ============================================================
   Sector UI :: observability hooks
   Captures errors/breadcrumbs and reports them through a safe sink.
   ============================================================ */

(function () {
  "use strict";

  var Sector = window.Sector = window.Sector || {};
  var config = (window.SECTOR_CONFIG && window.SECTOR_CONFIG.observability) || {};
  var state = {
    enabled: !!config.enabled,
    endpoint: config.endpoint || "",
    sampleRate: typeof config.sampleRate === "number" ? config.sampleRate : 1,
    reporter: null,
    breadcrumbs: [],
    seen: new Set()
  };

  function sanitize(value, depth) {
    depth = depth || 0;
    if (depth > 4 || value == null) return value;
    if (typeof value === "string") {
      return value.replace(/(token|password|passphrase|authorization|secret)=([^&\s]+)/gi, "$1=[redacted]");
    }
    if (Array.isArray(value)) return value.slice(0, 20).map(function (item) { return sanitize(item, depth + 1); });
    if (typeof value === "object") {
      var out = {};
      Object.keys(value).slice(0, 30).forEach(function (key) {
        if (/^(password|passphrase|token|authorization|secret|cookie)$/i.test(key)) {
          out[key] = "[redacted]";
        } else {
          out[key] = sanitize(value[key], depth + 1);
        }
      });
      return out;
    }
    return value;
  }

  function shouldnSample() {
    return Math.random() <= state.sampleRate;
  }

  function breadcrumb(message, data) {
    state.breadcrumbs.push({ at: new Date().toISOString(), message: String(message), data: sanitize(data) });
    if (state.breadcrumbs.length > 20) state.breadcrumbs.shift();
  }

  function report(payload) {
    var body = sanitize(Object.assign({
      at: new Date().toISOString(),
      url: location.href,
      userAgent: navigator.userAgent,
      breadcrumbs: state.breadcrumbs.slice(-10)
    }, payload));

    if (typeof state.reporter === "function") {
      state.reporter(body);
      return Promise.resolve(body);
    }

    if (state.enabled && state.endpoint && window.Sector.api) {
      return window.Sector.api.post(state.endpoint, body, { retry: false }).catch(function () { /* never break UX */ });
    }

    return Promise.resolve(body);
  }

  function capture(error, context) {
    var message = error && error.message ? error.message : String(error || "Unknown error");
    var key = message + "|" + (context && context.source ? context.source : "");
    if (state.seen.has(key)) return Promise.resolve(null);
    state.seen.add(key);
    if (state.seen.size > 50) state.seen.clear();

    if (!shouldnSample()) return Promise.resolve(null);

    return report({
      type: "error",
      message: message,
      stack: error && error.stack ? String(error.stack).slice(0, 2000) : "",
      status: error && error.status ? error.status : 0,
      code: error && error.code ? error.code : "",
      context: context || null
    });
  }

  function configure(options) {
    options = options || {};
    if (options.enabled != null) state.enabled = !!options.enabled;
    if (options.endpoint != null) state.endpoint = options.endpoint;
    if (options.sampleRate != null) state.sampleRate = Number(options.sampleRate);
    if (options.reporter !== undefined) state.reporter = options.reporter;
    return api;
  }

  document.addEventListener("sector:api-error", function (event) {
    capture(event.detail && event.detail.error, { source: "api" });
  });

  window.addEventListener("error", function (event) {
    capture(event.error || new Error(event.message), { source: "window" });
  });

  window.addEventListener("unhandledrejection", function (event) {
    capture(event.reason, { source: "promise" });
  });

  var api = {
    capture: capture,
    breadcrumb: breadcrumb,
    report: report,
    configure: configure,
    state: function () {
      return { enabled: state.enabled, endpoint: !!state.endpoint, sampleRate: state.sampleRate, breadcrumbs: state.breadcrumbs.length };
    }
  };

  if (state.enabled) breadcrumb("app:start");
  Sector.observe = api;
  window.SectorObserve = api;
})();
