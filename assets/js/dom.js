/* ============================================================
   Sector UI :: shared DOM and formatting utilities
   ============================================================ */

(function () {
  "use strict";

  var Sector = window.Sector = window.Sector || {};
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  var scroll = { active: false, previous: "" };

  /**
   * Query one element.
   * @param {string} selector
   * @param {ParentNode} [root]
   * @returns {Element|null}
   */
  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  /**
   * Query all elements as an array.
   * @param {string} selector
   * @param {ParentNode} [root]
   * @returns {Element[]}
   */
  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  /**
   * Bind an event listener.
   * @param {EventTarget} target
   * @param {string} type
   * @param {EventListener} handler
   * @param {boolean|AddEventListenerOptions} [options]
   * @returns {void}
   */
  function on(target, type, handler, options) {
    target.addEventListener(type, handler, options);
  }

  /**
   * Debounce a function.
   * @param {Function} fn
   * @param {number} [wait=150]
   * @returns {Function}
   */
  function debounce(fn, wait) {
    var timer = null;
    var delay = wait == null ? 150 : wait;

    return function () {
      var args = arguments;
      var context = this;
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () {
        timer = null;
        fn.apply(context, args);
      }, delay);
    };
  }

  /**
   * Focus an element without scrolling the page.
   * @param {HTMLElement|null} el
   * @returns {void}
   */
  function focusElement(el) {
    if (!el || typeof el.focus !== "function") return;
    try {
      el.focus({ preventScroll: true });
    } catch {
      el.focus();
    }
  }

  /**
   * Collect visible focusable elements.
   * @param {HTMLElement} container
   * @param {string} [selector]
   * @returns {HTMLElement[]}
   */
  function focusables(container, selector) {
    return $$(selector || FOCUSABLE, container).filter(function (el) {
      if (el.getAttribute("aria-hidden") === "true") return false;
      var style = window.getComputedStyle(el);
      return style.visibility !== "hidden" && style.display !== "none" && el.getClientRects().length > 0;
    });
  }

  /**
   * Focus the first focusable element, or [data-autofocus].
   * @param {HTMLElement} container
   * @returns {void}
   */
  function focusFirst(container) {
    if (!container) return;
    var target = container.querySelector("[data-autofocus]") || focusables(container)[0] || container;
    focusElement(target);
  }

  /**
   * Trap Tab / Shift+Tab inside a container.
   * @param {HTMLElement} container
   * @param {KeyboardEvent} event
   * @returns {boolean} true when the event was handled
   */
  function trapFocus(container, event) {
    if (!container || event.key !== "Tab") return false;

    var items = focusables(container);
    if (!items.length) {
      event.preventDefault();
      focusElement(container);
      return true;
    }

    var index = items.indexOf(document.activeElement);
    var next;

    if (event.shiftKey) next = index <= 0 ? items.length - 1 : index - 1;
    else next = index === -1 || index === items.length - 1 ? 0 : index + 1;

    event.preventDefault();
    focusElement(items[next]);
    return true;
  }


  /**
   * Lock or unlock body scrolling. Idempotent.
   * @param {boolean} locked
   * @returns {void}
   */
  function lockScroll(locked) {
    if (locked) {
      if (scroll.active) return;
      scroll.previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      scroll.active = true;
      return;
    }

    if (!scroll.active) return;
    document.body.style.overflow = scroll.previous;
    scroll.active = false;
  }

  /**
   * Toggle inert on an element with an aria-hidden fallback.
   * @param {HTMLElement|null} el
   * @param {boolean} on
   * @returns {void}
   */
  function setInert(el, enabled) {
    if (!el) return;
    if ("inert" in el) el.inert = enabled;
    else if (enabled) el.setAttribute("aria-hidden", "true");
    else el.removeAttribute("aria-hidden");
  }

  /**
   * Format a date with Intl.
   * @param {Date|string|number} value
   * @param {Intl.DateTimeFormatOptions} [options]
   * @param {string} [locale]
   * @returns {string}
   */
  function formatDate(value, options, locale) {
    var date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return "";

    return new Intl.DateTimeFormat(locale || undefined, options || {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }).format(date).toUpperCase();
  }

  /**
   * Format a number as currency.
   * @param {number} value
   * @param {string} [currency="USD"]
   * @param {string} [locale="en-US"]
   * @returns {string}
   */
  function formatMoney(value, currency, locale) {
    return new Intl.NumberFormat(locale || "en-US", {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: 0
    }).format(Number(value));
  }

  Sector.dom = {
    $: $,
    $$: $$,
    on: on,
    debounce: debounce,
    focusElement: focusElement,
    focusables: focusables,
    focusFirst: focusFirst,
    trapFocus: trapFocus,
    lockScroll: lockScroll,
    setInert: setInert,
    formatDate: formatDate,
    formatMoney: formatMoney
  };
})();
