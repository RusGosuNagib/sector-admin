/* ============================================================
   Sector UI :: project configuration
   Change currency or force a locale without editing JS modules.
   ============================================================ */

window.SECTOR_CONFIG = Object.assign({
  currency: "USD",
  locale: null, // null = navigator.language, e.g. "en-GB" or "ru-RU"
  apiBase: "", // same-origin by default; update CSP connect-src for a remote API
  apiTimeout: 15000,
  apiRetries: 2
}, window.SECTOR_CONFIG || {});
