/* ============================================================
   Sector UI :: locale, number, date and time formatting
   Locale resolution: ?lang=ru -> SECTOR_CONFIG.locale -> navigator.language
   ============================================================ */

(function () {
  "use strict";

  var Sector = window.Sector = window.Sector || {};
  var config = window.SECTOR_CONFIG || {};

  var params = new URLSearchParams(window.location.search);
  var stored = null;
  try { stored = JSON.parse(localStorage.getItem("sector.prefs") || "null"); } catch { stored = null; }
  var preference = stored && stored.locale;
  var locale = params.get("lang") || preference || config.locale || navigator.language || "en";
  var language = String(locale).toLowerCase();
  var primary = language.split("-")[0];
  var currency = config.currency || "USD";

  var messages = {
    en: {
      "search.placeholder": "SEARCH PAGES, ACTIONS…",
      "search.group.pages": "Pages",
      "search.group.actions": "Actions",
      "search.group.operators": "Operators",
      "search.group.transactions": "Transactions",
      "search.empty": "No matches. Try “forms”, “theme” or “notifications”.",
      "search.run": "RUN",
      "search.open": "↵",
      "notifications.title": "NOTIFICATIONS",
      "notifications.markAll": "MARK ALL READ",
      "notifications.viewAll": "VIEW ALL LOGS",
      "notifications.cleared": "Notifications cleared",
      "notifications.clearedBody": "All notifications marked as read.",
      "notifications.readOne": "Notification read",
      "notifications.readOneBody": "{title} marked as read.",
      "notifications.none": "All caught up",
      "notifications.noneBody": "There are no unread notifications.",
      "nav.group.overview": "Overview",
      "nav.group.data": "Data",
      "nav.group.interface": "Interface",
      "nav.group.account": "Account",
      "nav.group.utility": "Utility",
      "nav.dashboard": "Dashboard",
      "nav.tables": "Tables",
      "nav.charts": "Charts",
      "nav.activity": "Activity",
      "nav.forms": "Forms",
      "nav.components": "Components",
      "nav.visual": "Visual Kit",
      "nav.profile": "Profile",
      "nav.settings": "Settings",
      "nav.notifications": "Notifications",
      "nav.login": "Login",
      "nav.404": "Error 404",
      "settings.eyebrow": "INTERFACE",
      "settings.title": "Appearance",
      "settings.accent": "ACCENT SIGNAL",
      "settings.density": "DENSITY",
      "settings.comfortable": "COMFORTABLE",
      "settings.compact": "COMPACT",
      "settings.language": "LANGUAGE",
      "settings.filters": "DISPLAY FILTERS",
      "settings.scan": "Scanline overlay",
      "settings.grid": "Background grid",
      "settings.motion": "Interface motion",
      "settings.note": "Appearance is stored locally in your browser. Charts and accents update instantly."
    },
    ru: {
      "search.placeholder": "ПОИСК СТРАНИЦ И ДЕЙСТВИЙ…",
      "search.group.pages": "Страницы",
      "search.group.actions": "Действия",
      "search.group.operators": "Операторы",
      "search.group.transactions": "Транзакции",
      "search.empty": "Ничего не найдено. Попробуйте «forms», «theme» или «notifications».",
      "search.run": "ЗАПУСК",
      "search.open": "↵",
      "notifications.title": "УВЕДОМЛЕНИЯ",
      "notifications.markAll": "ПРОЧИТАТЬ ВСЕ",
      "notifications.viewAll": "ВСЕ СОБЫТИЯ",
      "notifications.cleared": "Уведомления прочитаны",
      "notifications.clearedBody": "Все уведомления отмечены как прочитанные.",
      "notifications.readOne": "Уведомление прочитано",
      "notifications.readOneBody": "«{title}» отмечено как прочитанное.",
      "notifications.none": "Всё прочитано",
      "notifications.noneBody": "Непрочитанных уведомлений нет.",
      "nav.group.overview": "Обзор",
      "nav.group.data": "Данные",
      "nav.group.interface": "Интерфейс",
      "nav.group.account": "Аккаунт",
      "nav.group.utility": "Утилиты",
      "nav.dashboard": "Дашборд",
      "nav.tables": "Таблицы",
      "nav.charts": "Графики",
      "nav.activity": "Активность",
      "nav.forms": "Формы",
      "nav.components": "Компоненты",
      "nav.visual": "Visual Kit",
      "nav.profile": "Профиль",
      "nav.settings": "Настройки",
      "nav.notifications": "Уведомления",
      "nav.login": "Вход",
      "nav.404": "Ошибка 404",
      "settings.eyebrow": "ИНТЕРФЕЙС",
      "settings.title": "Внешний вид",
      "settings.accent": "АКЦЕНТНЫЙ СИГНАЛ",
      "settings.density": "ПЛОТНОСТЬ",
      "settings.comfortable": "КОМФОРТНО",
      "settings.compact": "КОМПАКТНО",
      "settings.language": "ЯЗЫК",
      "settings.filters": "ФИЛЬТРЫ ДИСПЛЕЯ",
      "settings.scan": "Сканлайны",
      "settings.grid": "Фоновая сетка",
      "settings.motion": "Анимация интерфейса",
      "settings.note": "Настройки хранятся локально в браузере. Графики и акценты обновляются сразу."
    }
  };

  if (!messages[primary]) primary = "en";

  /**
   * Translate a dictionary key with `{name}` interpolation.
   * @param {string} key
   * @param {Record<string, string|number>} [vars]
   * @returns {string}
   */
  function t(key, vars) {
    var value = messages[primary][key];
    if (value == null) value = messages.en[key];
    if (value == null) return key;

    return String(value).replace(/\{(\w+)\}/g, function (match, name) {
      return vars && vars[name] != null ? String(vars[name]) : match;
    });
  }

  function toDate(value) {
    if (value instanceof Date) return value;
    if (value == null || value === "") return null;
    var date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function formatNumber(value, options) {
    var number = Number(value);
    if (Number.isNaN(number)) return "";
    return new Intl.NumberFormat(locale, options || {}).format(number);
  }

  function formatMoney(value, currencyCode, localeOverride) {
    var number = Number(value);
    if (Number.isNaN(number)) return "";

    return new Intl.NumberFormat(localeOverride || locale, {
      style: "currency",
      currency: currencyCode || currency,
      maximumFractionDigits: 0
    }).format(number);
  }

  function formatDate(value, options, localeOverride) {
    var date = toDate(value);
    if (!date) return "";

    return new Intl.DateTimeFormat(localeOverride || locale, options || {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }).format(date).toUpperCase();
  }

  function formatTime(value, options, localeOverride) {
    var date = toDate(value);
    if (!date) return "";

    return new Intl.DateTimeFormat(localeOverride || locale, options || {
      hour: "2-digit",
      minute: "2-digit"
    }).format(date);
  }

  function formatDateTime(value) {
    var date = toDate(value);
    if (!date) return "";

    var day = new Intl.DateTimeFormat(locale, { day: "2-digit", month: "short" }).format(date);
    var time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(date);
    return (day + " · " + time).toUpperCase();
  }

  function formatShortTime(value) {
    var date = toDate(value);
    if (!date) return "";

    return new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(date).toUpperCase();
  }

  function usesHour12() {
    return new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hour12 === true;
  }

  function formatClock(value) {
    var date = toDate(value) || new Date();
    var options = { hour: "2-digit", minute: "2-digit", second: "2-digit" };

    if (usesHour12()) options.hour12 = true;
    else options.hourCycle = "h23";

    return new Intl.DateTimeFormat(locale, options).format(date).toUpperCase();
  }

  function formatRelativeTime(value, now) {
    var date = toDate(value);
    if (!date) return "";

    var reference = toDate(now);
    var diff = (reference ? reference.getTime() : Date.now()) - date.getTime();
    var abs = Math.abs(diff);
    var rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: "short" });

    if (abs < 60000) return rtf.format(-Math.round(diff / 1000), "second").toUpperCase();
    if (abs < 3600000) return rtf.format(-Math.round(diff / 60000), "minute").toUpperCase();
    if (abs < 86400000) return rtf.format(-Math.round(diff / 3600000), "hour").toUpperCase();
    if (abs < 2592000000) return rtf.format(-Math.round(diff / 86400000), "day").toUpperCase();
    if (abs < 31536000000) return rtf.format(-Math.round(diff / 2592000000), "month").toUpperCase();
    return rtf.format(-Math.round(diff / 31536000000), "year").toUpperCase();
  }

  /**
   * Translate every [data-i18n] and [data-i18n-attr] node.
   * @param {ParentNode} [root]
   * @returns {void}
   */
  function applyTranslations(root) {
    var scope = root || document;
    document.documentElement.lang = primary;

    scope.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });

    scope.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      (el.getAttribute("data-i18n-attr") || "").split(";").forEach(function (pair) {
        var split = pair.indexOf(":");
        if (split === -1) return;
        var attr = pair.slice(0, split).trim();
        var key = pair.slice(split + 1).trim();
        if (attr && key) el.setAttribute(attr, t(key));
      });
    });
  }

  var dom = Sector.dom = Sector.dom || {};
  dom.formatNumber = formatNumber;
  dom.formatMoney = formatMoney;
  dom.formatDate = formatDate;
  dom.formatTime = formatTime;
  dom.formatDateTime = formatDateTime;
  dom.formatShortTime = formatShortTime;
  dom.formatClock = formatClock;
  dom.formatRelativeTime = formatRelativeTime;

  /** @type {object} */
  Sector.i18n = {
    locale: locale,
    language: language,
    currency: currency,
    t: t,
    messages: messages,
    formatNumber: formatNumber,
    formatMoney: formatMoney,
    formatDate: formatDate,
    formatTime: formatTime,
    formatDateTime: formatDateTime,
    formatShortTime: formatShortTime,
    formatClock: formatClock,
    formatRelativeTime: formatRelativeTime,
    usesHour12: usesHour12,
    apply: applyTranslations
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { applyTranslations(); });
  } else {
    applyTranslations();
  }
})();
