/* ============================================================
   Sector UI :: project configuration
   Change currency or force a locale without editing JS modules.
   ============================================================ */

window.SECTOR_CONFIG = Object.assign({
  brand: {
    name: "SECTOR",
    subtitle: "ADMIN SYSTEM",
    version: "1.0.7",
    startUrl: "index.html",
    logo: "", // optional image URL; empty = built-in SVG mark
    favicon: "" // optional favicon URL
  },
  currency: "USD",
  locale: null, // null = navigator.language, e.g. "en-GB" or "ru-RU"
  timezone: null, // e.g. "Europe/Berlin"; null = browser timezone
  apiBase: "", // same-origin by default; update CSP connect-src for a remote API
  apiTimeout: 15000,
  apiRetries: 2,
  observability: {
    enabled: false,
    endpoint: "",
    sampleRate: 1
  },
  realtime: {
    transport: "poll", // poll | sse | websocket
    interval: 5000
  },
  search: {
    enabled: false, // set true after wiring the endpoint
    endpoint: "/api/search",
    debounce: 180,
    minLength: 2,
    limit: 8
  },
  auth: {
    enabled: false, // enable after wiring loginUrl/refreshUrl or the demo adapter
    loginUrl: "",
    refreshUrl: "",
    logoutUrl: "",
    ttl: 30 * 60 * 1000,
    persist: false // sessionStorage; true = localStorage
  }
}, window.SECTOR_CONFIG || {});
