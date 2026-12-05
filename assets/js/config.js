/* ============================================================
   Sector UI :: project configuration
   Change currency or force a locale without editing JS modules.
   ============================================================ */

window.SECTOR_CONFIG = Object.assign({
  currency: "USD",
  locale: null // null = navigator.language, e.g. "en-GB" or "ru-RU"
}, window.SECTOR_CONFIG || {});
