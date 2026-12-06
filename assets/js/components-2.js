/* ============================================================
   Sector UI :: components-2 lab
   Vanilla implementations of advanced form, navigation, overlay
   and data components. No dependencies, no inline styles.
   ============================================================ */

(function () {
  "use strict";

  var Sector = window.Sector = window.Sector || {};

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function make(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  }

  function toast(title, message, type) {
    if (typeof window.sectorToast === "function") {
      window.sectorToast(title, message, type || "accent");
    }
  }

  function elevate(root) {
    var card = root.closest(".c2-card, .panel");
    if (!card) return;
    var open = card.querySelector(
      ".c2-cal:not([hidden]), .c2-combo__list:not([hidden]), .c2-menu__panel:not([hidden]), .c2-pop__panel:not([hidden])"
    );
    card.classList.toggle("is-elevated", !!open);
  }

  function setIcon(host, name) {
    if (!host) return;
    host.setAttribute("data-icon", name);
    host.innerHTML = "";
    if (window.SectorIcons) window.SectorIcons.render(host.parentNode || host);
  }

  function pad(value) {
    return value < 10 ? "0" + value : String(value);
  }

  function iso(date) {
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  }

  function parseIso(value) {
    var parts = String(value || "").split("-");
    if (parts.length !== 3) return null;
    var date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return isNaN(date.getTime()) ? null : date;
  }

  function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  function addDays(date, amount) {
    var next = new Date(date);
    next.setDate(next.getDate() + amount);
    return next;
  }

  function addMonths(date, amount) {
    return new Date(date.getFullYear(), date.getMonth() + amount, 1);
  }

  function readStored(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function writeStored(key, value) {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }

  function removeStored(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* storage unavailable */
    }
  }

  /* ----------------------------------------------------------
     searchable select
     ---------------------------------------------------------- */

  function initCombobox() {
    $$("[data-combo]").forEach(function (root) {
      if (root.__c2Init) return;
      root.__c2Init = true;

      var input = $("[data-combo-input]", root);
      var list = $("[data-combo-list]", root);
      var hint = $("[data-combo-value]");
      var options = [
        { name: "K. VOSS", meta: "OPERATOR · SECTOR 01" },
        { name: "M. OKADA", meta: "SUPERVISOR · SECTOR 02" },
        { name: "R. SANTOS", meta: "OPERATOR · SECTOR 04" },
        { name: "J. REYES", meta: "ANALYST · SECTOR 03" },
        { name: "A. NOVAK", meta: "MEDTECH · SECTOR 05" },
        { name: "T. IBRAHIM", meta: "NETRUNNER · SECTOR 02" }
      ];
      var visible = options.slice();
      var active = -1;
      var selected = "";

      options.forEach(function (option, index) {
        option.id = "c2-combo-opt-" + index;
      });

      function open() {
        list.hidden = false;
        input.setAttribute("aria-expanded", "true");
        elevate(root);
      }

      function close() {
        list.hidden = true;
        input.setAttribute("aria-expanded", "false");
        input.removeAttribute("aria-activedescendant");
        active = -1;
        elevate(root);
      }

      function paint() {
        list.innerHTML = "";
        if (!visible.length) {
          list.appendChild(make("div", "c2-combo__empty", "No operators match."));
          return;
        }
        visible.forEach(function (option, index) {
          var button = make("button", "c2-combo__option");
          button.type = "button";
          button.id = option.id;
          button.setAttribute("role", "option");
          button.setAttribute("aria-selected", option.name === selected ? "true" : "false");
          button.setAttribute("data-index", String(index));
          button.appendChild(document.createTextNode(option.name));
          button.appendChild(make("span", "mono", option.meta));
          list.appendChild(button);
        });
      }

      function highlight(index) {
        var buttons = $$(".c2-combo__option", list);
        if (!buttons.length) return;
        active = (index + buttons.length) % buttons.length;
        buttons.forEach(function (button, i) {
          button.classList.toggle("is-active", i === active);
        });
        var current = buttons[active];
        input.setAttribute("aria-activedescendant", current.id);
        if (current.scrollIntoView) current.scrollIntoView({ block: "nearest" });
      }

      function choose(name) {
        selected = name;
        input.value = name;
        hint.textContent = "Selected: " + name;
        close();
      }

      input.addEventListener("focus", function () {
        if (!input.value) visible = options.slice();
        open();
        paint();
      });

      input.addEventListener("input", function () {
        var term = input.value.trim().toLowerCase();
        visible = options.filter(function (option) {
          return (option.name + " " + option.meta).toLowerCase().indexOf(term) !== -1;
        });
        open();
        paint();
        if (visible.length) highlight(0);
      });

      input.addEventListener("keydown", function (event) {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          open();
          highlight(active + 1);
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          open();
          highlight(active - 1);
        } else if (event.key === "Enter") {
          if (active !== -1 && visible[active]) {
            event.preventDefault();
            choose(visible[active].name);
          }
        } else if (event.key === "Escape") {
          close();
        }
      });

      list.addEventListener("pointerdown", function (event) {
        var option = event.target.closest(".c2-combo__option");
        if (!option) return;
        event.preventDefault();
        var index = Number(option.getAttribute("data-index"));
        if (visible[index]) choose(visible[index].name);
      });

      root.addEventListener("click", function (event) {
        if (event.target.closest(".c2-combo__caret") || event.target === input) {
          input.focus();
        }
      });

      document.addEventListener("click", function (event) {
        if (!root.contains(event.target)) close();
      });

      paint();
    });
  }

  /* ----------------------------------------------------------
     tags input
     ---------------------------------------------------------- */

  function initTags() {
    $$("[data-tags]").forEach(function (root) {
      if (root.__c2Init) return;
      root.__c2Init = true;

      var input = $("[data-tags-input]", root);
      var chips = $("[data-tags-chips]", root);
      var hint = $("[data-tags-value]");
      var values = (root.getAttribute("data-value") || "")
        .split(",")
        .map(function (item) { return item.trim(); })
        .filter(Boolean);

      function sync() {
        root.setAttribute("data-value", values.join(", "));
        hint.textContent = values.length + " selected";
      }

      function render() {
        chips.innerHTML = "";
        values.forEach(function (value) {
          var chip = make("span", "c2-tag", value);
          var remove = make("button", null, "\u00d7");
          remove.type = "button";
          remove.setAttribute("aria-label", "Remove " + value);
          remove.addEventListener("click", function () {
            values = values.filter(function (item) { return item !== value; });
            render();
            sync();
          });
          chip.appendChild(remove);
          chips.appendChild(chip);
        });
      }

      function add(raw) {
        var value = String(raw || "").trim().replace(/\s+/g, " ").toUpperCase();
        if (!value || values.indexOf(value) !== -1) return;
        values.push(value);
        render();
        sync();
      }

      input.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === ",") {
          event.preventDefault();
          add(input.value);
          input.value = "";
        } else if (event.key === "Backspace" && !input.value && values.length) {
          values.pop();
          render();
          sync();
        }
      });

      input.addEventListener("change", function () {
        if (input.value.trim()) {
          add(input.value);
          input.value = "";
        }
      });

      render();
      sync();
    });
  }

  /* ----------------------------------------------------------
     date picker and range
     ---------------------------------------------------------- */

  function initDatepickers() {
    $$("[data-datepicker]").forEach(function (root) {
      if (root.__c2Init) return;
      root.__c2Init = true;

      var mode = root.getAttribute("data-datepicker");
      var toggle = $("[data-date-toggle], [data-range-toggle]", root);
      var cal = $("[data-date-cal], [data-range-cal]", root);
      var grid = $("[data-cal-grid]", root);
      var label = $("[data-cal-label]", root);
      var hint = $("[data-range-hint]", root);
      var single = $("[data-date-input]", root);
      var startInput = $("[data-range-start]", root);
      var endInput = $("[data-range-end]", root);
      var today = startOfDay(new Date());
      var view = new Date(today.getFullYear(), today.getMonth(), 1);
      var state = { start: null, end: null, pending: null };

      if (mode === "single" && single) {
        state.start = addDays(today, 90);
        single.value = iso(state.start);
      }
      if (mode === "range") {
        state.start = addDays(today, -7);
        state.end = today;
        startInput.value = iso(state.start);
        endInput.value = iso(state.end);
        if (hint) hint.textContent = "8-day window selected.";
      }

      function close() {
        cal.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
        elevate(root);
      }

      function open() {
        cal.hidden = false;
        toggle.setAttribute("aria-expanded", "true");
        elevate(root);
        render();
      }

      function inRange(value) {
        if (!state.start || !state.end) return false;
        var date = parseIso(value);
        return date && date >= state.start && date <= state.end;
      }

      function render() {
        label.textContent = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" })
          .format(view)
          .toUpperCase();
        grid.innerHTML = "";
        ["SU", "MO", "TU", "WE", "TH", "FR", "SA"].forEach(function (day) {
          grid.appendChild(make("span", "c2-cal__dow", day));
        });

        var first = new Date(view.getFullYear(), view.getMonth(), 1);
        var offset = first.getDay();
        var days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
        var i;
        for (i = 0; i < offset; i += 1) {
          grid.appendChild(make("span", "c2-cal__dow", ""));
        }
        for (i = 1; i <= days; i += 1) {
          (function (day) {
            var date = new Date(view.getFullYear(), view.getMonth(), day);
            var value = iso(date);
            var button = make("button", "c2-cal__day", String(day));
            button.type = "button";
            button.setAttribute("data-day", value);
            button.setAttribute("aria-label", value);
            if (date.getTime() === today.getTime()) button.classList.add("is-today");
            if (state.start && value === iso(state.start)) button.classList.add("is-start");
            if (state.end && value === iso(state.end)) button.classList.add("is-end");
            if (mode === "range" && inRange(value)) button.classList.add("is-in-range");
            if (mode === "single" && state.start && value === iso(state.start)) {
              button.setAttribute("aria-pressed", "true");
            }
            button.addEventListener("click", function () { pick(value); });
            grid.appendChild(button);
          }(i));
        }
      }

      function pick(value) {
        var date = parseIso(value);
        if (!date) return;

        if (mode === "single") {
          state.start = date;
          single.value = value;
          close();
          return;
        }

        if (!state.pending) {
          state.start = date;
          state.end = null;
          state.pending = date;
          startInput.value = value;
          endInput.value = "";
          if (hint) hint.textContent = "Start " + value + " selected. Pick an end date.";
          render();
          return;
        }

        if (date < state.pending) {
          state.start = date;
          state.end = state.pending;
        } else {
          state.start = state.pending;
          state.end = date;
        }
        startInput.value = iso(state.start);
        endInput.value = iso(state.end);
        if (hint) {
          var days = Math.round((state.end - state.start) / 86400000) + 1;
          hint.textContent = days + "-day window selected.";
        }
        state.pending = null;
        close();
      }

      toggle.addEventListener("click", function () {
        if (cal.hidden) open();
        else close();
      });

      $("[data-cal-prev]", root).addEventListener("click", function () {
        view = addMonths(view, -1);
        render();
      });

      $("[data-cal-next]", root).addEventListener("click", function () {
        view = addMonths(view, 1);
        render();
      });

      cal.addEventListener("click", function (event) {
        event.stopPropagation();
      });

      cal.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          close();
          toggle.focus();
        }
      });

      document.addEventListener("click", function (event) {
        if (!root.contains(event.target)) close();
      });

      render();
    });
  }

  /* ----------------------------------------------------------
     range slider + stepper
     ---------------------------------------------------------- */

  function initRange() {
    $$("[data-range-input]").forEach(function (input) {
      var out = $("[data-range-out]");
      function sync() {
        if (out) out.textContent = input.value + "%";
        input.setAttribute("aria-valuetext", input.value + " percent");
      }
      input.addEventListener("input", sync);
      sync();
    });
  }

  function initStepper() {
    $$("[data-stepper]").forEach(function (root) {
      var input = $("[data-step-input]", root);
      var out = $("[data-step-out]");
      var min = Number(input.getAttribute("min") || 0);
      var max = Number(input.getAttribute("max") || 99);

      function sync() {
        var value = Math.max(min, Math.min(max, Number(input.value) || min));
        input.value = String(value);
        out.textContent = "Squad of " + value + " operator" + (value === 1 ? "" : "s");
        $$("[data-step]", root).forEach(function (button) {
          var delta = Number(button.getAttribute("data-step"));
          button.disabled = delta < 0 ? value <= min : value >= max;
        });
      }

      $$("[data-step]", root).forEach(function (button) {
        button.addEventListener("click", function () {
          input.value = String(Number(input.value) + Number(button.getAttribute("data-step")));
          sync();
        });
      });

      input.addEventListener("input", sync);
      sync();
    });
  }

  /* ----------------------------------------------------------
     phone mask
     ---------------------------------------------------------- */

  function initPhone() {
    var country = $("[data-phone-country]");
    var input = $("[data-phone]");
    var out = $("[data-phone-out]");
    if (!country || !input) return;

    var formats = {
      us: { dial: "+1", groups: [3, 3, 4], seps: [") ", "-"], open: "(" },
      ru: { dial: "+7", groups: [3, 3, 2, 2], seps: [") ", "-", "-"], open: "(" },
      de: { dial: "+49", groups: [3, 4, 4], seps: [" ", " "], open: "" },
      jp: { dial: "+81", groups: [2, 4, 4], seps: ["-", "-"], open: "" }
    };

    function format(digits) {
      var config = formats[country.value] || formats.us;
      var result = config.open;
      var index = 0;
      var output = "";
      config.groups.forEach(function (size, groupIndex) {
        var chunk = digits.slice(index, index + size);
        if (!chunk) return;
        output += chunk;
        index += size;
        if (chunk.length === size && groupIndex < config.groups.length - 1) {
          output += config.seps[groupIndex];
        }
      });
      if (!output) return "";
      return result + output;
    }

    function maxDigits() {
      var config = formats[country.value] || formats.us;
      return config.groups.reduce(function (sum, size) { return sum + size; }, 0);
    }

    function sync() {
      var digits = input.value.replace(/\D/g, "").slice(0, maxDigits());
      input.value = format(digits);
      out.textContent = digits ? (formats[country.value] || formats.us).dial + " " + digits : "No number entered";
    }

    input.addEventListener("input", sync);
    country.addEventListener("change", sync);
    sync();
  }

  /* ----------------------------------------------------------
     OTP input
     ---------------------------------------------------------- */

  function initOtp() {
    $$("[data-otp]").forEach(function (root) {
      if (root.__c2Init) return;
      root.__c2Init = true;

      var out = $("[data-otp-out]");
      var inputs = [];
      for (var i = 0; i < 6; i += 1) {
        var field = make("input");
        field.type = "text";
        field.inputMode = "numeric";
        field.maxLength = 1;
        field.autocomplete = "one-time-code";
        field.setAttribute("aria-label", "Digit " + (i + 1));
        field.className = "c2-otp__input";
        root.appendChild(field);
        inputs.push(field);
      }

      function code() {
        return inputs.map(function (item) { return item.value; }).join("");
      }

      function sync() {
        var value = code();
        root.setAttribute("data-value", value);
        if (value.length === 6) {
          out.textContent = "Token complete: " + value;
        } else {
          out.textContent = value.length + " of 6 digits entered";
        }
      }

      inputs.forEach(function (field, index) {
        field.addEventListener("input", function () {
          field.value = field.value.replace(/\D/g, "").slice(-1);
          if (field.value && inputs[index + 1]) inputs[index + 1].focus();
          sync();
        });

        field.addEventListener("keydown", function (event) {
          if (event.key === "Backspace" && !field.value && inputs[index - 1]) {
            event.preventDefault();
            inputs[index - 1].value = "";
            inputs[index - 1].focus();
            sync();
          } else if (event.key === "ArrowLeft" && inputs[index - 1]) {
            event.preventDefault();
            inputs[index - 1].focus();
          } else if (event.key === "ArrowRight" && inputs[index + 1]) {
            event.preventDefault();
            inputs[index + 1].focus();
          }
        });
      });

      root.addEventListener("paste", function (event) {
        var digits = (event.clipboardData ? event.clipboardData.getData("text") : "")
          .replace(/\D/g, "")
          .slice(0, 6);
        if (!digits) return;
        event.preventDefault();
        inputs.forEach(function (field, index) {
          field.value = digits[index] || "";
        });
        var target = inputs[Math.min(digits.length, 5)];
        if (target) target.focus();
        sync();
      });

      sync();
    });
  }

  /* ----------------------------------------------------------
     password strength
     ---------------------------------------------------------- */

  function initPassword() {
    var input = $("[data-pw]");
    var bars = $("[data-pw-bars]");
    var text = $("[data-pw-text]");
    var toggle = $("[data-pw-toggle]");
    if (!input || !bars || !text) return;

    var labels = ["empty", "weak", "fair", "good", "strong"];

    function score(value) {
      if (!value) return 0;
      var points = 0;
      if (value.length >= 8) points += 1;
      if (value.length >= 14) points += 1;
      if (/[a-z]/.test(value) && /[A-Z]/.test(value)) points += 1;
      if (/\d/.test(value)) points += 1;
      if (/[^A-Za-z0-9]/.test(value)) points += 1;
      return Math.min(4, Math.max(1, points - 1));
    }

    function sync() {
      var value = input.value;
      var level = score(value);
      bars.setAttribute("data-score", String(level));
      text.textContent = "Strength: " + labels[level];
      input.setAttribute("aria-describedby", "c2PwText");
      text.id = "c2PwText";
    }

    input.addEventListener("input", sync);

    if (toggle) {
      toggle.addEventListener("click", function () {
        var visible = input.type === "text";
        input.type = visible ? "password" : "text";
        toggle.setAttribute("aria-pressed", visible ? "false" : "true");
        toggle.setAttribute("aria-label", visible ? "Show passphrase" : "Hide passphrase");
        input.focus();
      });
    }

    sync();
  }

  /* ----------------------------------------------------------
     rating
     ---------------------------------------------------------- */

  function initRating() {
    $$("[data-rating]").forEach(function (root) {
      if (root.__c2Init) return;
      root.__c2Init = true;

      var stars = $$("[data-rating-value]", root);
      var out = $("[data-rating-out]");
      var value = 0;
      var preview = 0;

      function paint() {
        var shown = preview || value;
        stars.forEach(function (star) {
          var index = Number(star.getAttribute("data-rating-value"));
          star.classList.toggle("is-on", index <= shown);
          star.setAttribute("aria-pressed", index === value ? "true" : "false");
          star.tabIndex = (value === 0 && index === 1) || index === value ? 0 : -1;
        });
      }

      function choose(next, focus) {
        value = next;
        preview = 0;
        out.textContent = value + " of 5 stars";
        root.setAttribute("data-value", String(value));
        paint();
        if (focus) stars[value - 1].focus();
      }

      stars.forEach(function (star) {
        var index = Number(star.getAttribute("data-rating-value"));
        star.addEventListener("click", function () { choose(index, false); });
        star.addEventListener("mouseenter", function () {
          preview = index;
          paint();
        });
        star.addEventListener("mouseleave", function () {
          preview = 0;
          paint();
        });
        star.addEventListener("focus", function () {
          preview = index;
          paint();
        });
        star.addEventListener("blur", function () {
          preview = 0;
          paint();
        });
      });

      root.addEventListener("keydown", function (event) {
        if (["ArrowRight", "ArrowUp", "ArrowLeft", "ArrowDown", "Home", "End"].indexOf(event.key) === -1) return;
        event.preventDefault();
        if (event.key === "Home") choose(1, true);
        else if (event.key === "End") choose(5, true);
        else if (event.key === "ArrowRight" || event.key === "ArrowUp") choose(Math.min(5, value + 1), true);
        else choose(Math.max(1, value - 1), true);
      });

      paint();
    });
  }

  /* ----------------------------------------------------------
     rich text editor
     ---------------------------------------------------------- */

  function initRte() {
    $$("[data-rte]").forEach(function (root) {
      if (root.__c2Init) return;
      root.__c2Init = true;

      var area = $("[data-rte-area]", root);
      var count = $("[data-rte-count]");
      var buttons = $$("[data-cmd]", root);

      function sync() {
        var words = (area.textContent || "").trim().split(/\s+/).filter(Boolean).length;
        var links = area.querySelectorAll("a").length;
        if (count) count.textContent = words + " words \u00b7 " + links + " links";
      }

      buttons.forEach(function (button) {
        button.addEventListener("mousedown", function (event) { event.preventDefault(); });
        button.addEventListener("click", function () {
          area.focus();
          try {
            document.execCommand(button.getAttribute("data-cmd"), false, null);
          } catch {
            /* command unsupported */
          }
          sync();
        });
      });

      area.addEventListener("input", sync);
      area.addEventListener("keyup", sync);
      sync();
    });
  }

  /* ----------------------------------------------------------
     signature pad
     ---------------------------------------------------------- */

  function initSignature() {
    var canvas = $("[data-sig]");
    if (!canvas) return;

    var ctx = canvas.getContext("2d");
    var status = $("[data-sig-status]");
    var clear = $("[data-sig-clear]");
    var drawing = false;
    var painted = false;
    var last = null;

    function configure() {
      var styles = window.getComputedStyle(canvas);
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = styles.getPropertyValue("--accent").trim() || "#ffc400";
    }

    function point(event) {
      var rect = canvas.getBoundingClientRect();
      return {
        x: (event.clientX - rect.left) * (canvas.width / rect.width),
        y: (event.clientY - rect.top) * (canvas.height / rect.height)
      };
    }

    function start(event) {
      drawing = true;
      last = point(event);
      if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
      event.preventDefault();
    }

    function move(event) {
      if (!drawing || !last) return;
      var next = point(event);
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(next.x, next.y);
      ctx.stroke();
      last = next;
      if (!painted) {
        painted = true;
        status.textContent = "Signature captured";
        canvas.setAttribute("aria-label", "Signature captured. Use clear to reset.");
      }
      event.preventDefault();
    }

    function end() {
      drawing = false;
      last = null;
    }

    configure();
    canvas.addEventListener("pointerdown", start);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);
    canvas.addEventListener("pointerleave", end);

    if (clear) {
      clear.addEventListener("click", function () {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        painted = false;
        status.textContent = "Awaiting signature";
        canvas.setAttribute("aria-label", "Signature drawing area");
      });
    }
  }

  /* ----------------------------------------------------------
     image cropper
     ---------------------------------------------------------- */

  function initCropper() {
    $$("[data-crop]").forEach(function (root) {
      if (root.__c2Init) return;
      root.__c2Init = true;

      var stage = $("[data-crop-stage]", root);
      var img = $("[data-crop-img]", root);
      var frame = $(".c2-crop__frame", root);
      var zoom = $("[data-crop-zoom]", root);
      var x = $("[data-crop-x]", root);
      var y = $("[data-crop-y]", root);
      var apply = $("[data-crop-apply]", root);
      var out = $("[data-crop-out]", root);

      function sync() {
        img.style.setProperty("--crop-zoom", String(Number(zoom.value) / 100));
        img.style.setProperty("--crop-x", x.value + "px");
        img.style.setProperty("--crop-y", y.value + "px");
      }

      [zoom, x, y].forEach(function (input) { input.addEventListener("input", sync); });
      sync();

      apply.addEventListener("click", function () {
        var size = stage.clientWidth;
        var natural = img.naturalWidth || 512;
        var scale = Number(zoom.value) / 100;
        var offsetX = (size - size * scale) / 2 + Number(x.value);
        var offsetY = (size - size * scale) / 2 + Number(y.value);
        var crop = frame.offsetWidth;
        var left = (size - crop) / 2;
        var top = (size - crop) / 2;
        var sourceX = (left - offsetX) / scale * (natural / size);
        var sourceY = (top - offsetY) / scale * (natural / size);
        var sourceSize = crop / scale * (natural / size);

        sourceSize = Math.min(sourceSize, natural);
        sourceX = Math.max(0, Math.min(natural - sourceSize, sourceX));
        sourceY = Math.max(0, Math.min(natural - sourceSize, sourceY));

        var canvas = document.createElement("canvas");
        canvas.width = 256;
        canvas.height = 256;
        var ctx = canvas.getContext("2d");
        ctx.drawImage(img, sourceX, sourceY, sourceSize, sourceSize, 0, 0, 256, 256);
        out.src = canvas.toDataURL("image/png");
        out.hidden = false;
        toast("Crop applied", "256 \u00d7 256 preview generated locally.", "ok");
      });
    });
  }

  /* ----------------------------------------------------------
     tree view
     ---------------------------------------------------------- */

  function initTree() {
    $$("[data-tree]").forEach(function (root) {
      if (root.__c2Init) return;
      root.__c2Init = true;

      var status = $("[data-tree-status]");

      function sync() {
        var expanded = $$("[role='treeitem'][aria-expanded='true']", root).length;
        status.textContent = expanded + " branch" + (expanded === 1 ? "" : "es") + " expanded";
      }

      root.addEventListener("click", function (event) {
        var row = event.target.closest("[data-tree-row]");
        if (!row) return;
        var item = row.closest("[role='treeitem']");
        var group = item.querySelector("ul[role='group']");
        if (group) {
          var open = item.getAttribute("aria-expanded") === "true";
          item.setAttribute("aria-expanded", open ? "false" : "true");
          group.hidden = open;
          var chevron = row.querySelector("[data-icon], .ico");
          setIcon(chevron, open ? "chevron-right" : "chevron-down");
          sync();
        }
        $$(".c2-tree__row", root).forEach(function (other) { other.classList.remove("is-selected"); });
        row.classList.add("is-selected");
      });

      sync();
    });
  }

  /* ----------------------------------------------------------
     nested menu
     ---------------------------------------------------------- */

  function initMenu() {
    $$("[data-menu]").forEach(function (root) {
      if (root.__c2Init) return;
      root.__c2Init = true;

      var toggle = $("[data-menu-toggle]", root);
      var panel = $("[data-menu-panel]", root);
      var subToggle = $("[data-submenu-toggle]", root);
      var subPanel = $("[data-submenu-panel]", root);

      function close() {
        panel.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
        if (subPanel) subPanel.hidden = true;
        if (subToggle) subToggle.setAttribute("aria-expanded", "false");
        elevate(root);
      }

      function open() {
        panel.hidden = false;
        toggle.setAttribute("aria-expanded", "true");
        elevate(root);
      }

      toggle.addEventListener("click", function () {
        if (panel.hidden) open();
        else close();
      });

      if (subToggle) {
        subToggle.addEventListener("click", function () {
          var openSub = subPanel.hidden;
          subPanel.hidden = !openSub;
          subToggle.setAttribute("aria-expanded", openSub ? "true" : "false");
        });
      }

      panel.addEventListener("click", function (event) {
        var item = event.target.closest("[data-menu-item]");
        if (!item) return;
        toast("Action", item.getAttribute("data-menu-item") + " (demo only).", "accent");
        close();
        toggle.focus();
      });

      panel.addEventListener("keydown", function (event) {
        var items = $$("[role='menuitem']", panel).filter(function (item) {
          return !item.closest("[hidden]");
        });
        var index = items.indexOf(document.activeElement);

        if (event.key === "Escape") {
          close();
          toggle.focus();
        } else if (event.key === "ArrowDown") {
          event.preventDefault();
          items[(index + 1) % items.length].focus();
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          items[(index - 1 + items.length) % items.length].focus();
        } else if (event.key === "ArrowRight" && document.activeElement === subToggle) {
          event.preventDefault();
          subToggle.click();
          var subItem = $("[role='menuitem']", subPanel);
          if (subItem) subItem.focus();
        } else if (event.key === "ArrowLeft" && document.activeElement && document.activeElement.closest("[data-submenu]")) {
          event.preventDefault();
          if (subPanel) subPanel.hidden = true;
          if (subToggle) {
            subToggle.setAttribute("aria-expanded", "false");
            subToggle.focus();
          }
        }
      });

      document.addEventListener("click", function (event) {
        if (!root.contains(event.target)) close();
      });
    });
  }

  /* ----------------------------------------------------------
     wizard
     ---------------------------------------------------------- */

  function initWizard() {
    $$("[data-wizard]").forEach(function (root) {
      if (root.__c2Init) return;
      root.__c2Init = true;

      var steps = $$("[data-wizard-step]", root);
      var bars = $$("[data-wizard-bar] span", root);
      var status = $("[data-wizard-status]", root);
      var prev = $("[data-wizard-prev]", root);
      var next = $("[data-wizard-next]", root);
      var name = $("[data-wizard-name]", root);
      var tier = $("[data-wizard-tier]", root);
      var summary = $("[data-wizard-summary]", root);
      var error = $("[data-wizard-error]", root);
      var step = 1;

      function paint() {
        steps.forEach(function (panel) {
          panel.hidden = Number(panel.getAttribute("data-wizard-step")) !== step;
        });
        bars.forEach(function (bar, index) {
          bar.classList.toggle("is-active", index < step);
        });
        status.textContent = "Step " + step + " of " + steps.length;
        prev.disabled = step === 1;
        next.textContent = step === steps.length ? "Deploy" : "Next";
        if (summary) {
          summary.textContent = "Callsign: " + (name.value || "—") + " · " + (tier ? tier.value : "");
        }
      }

      next.addEventListener("click", function () {
        if (step === 1 && !name.value.trim()) {
          error.hidden = false;
          name.setAttribute("aria-invalid", "true");
          name.focus();
          return;
        }
        error.hidden = true;
        name.removeAttribute("aria-invalid");
        if (step < steps.length) {
          step += 1;
          paint();
          return;
        }
        toast("Wizard complete", "Operator " + name.value.trim().toUpperCase() + " provisioned (demo).", "ok");
      });

      prev.addEventListener("click", function () {
        if (step > 1) {
          step -= 1;
          paint();
        }
      });

      name.addEventListener("input", function () {
        error.hidden = true;
        name.removeAttribute("aria-invalid");
        if (step === steps.length) paint();
      });

      if (tier) tier.addEventListener("change", paint);
      paint();
    });
  }

  /* ----------------------------------------------------------
     carousel
     ---------------------------------------------------------- */

  function initCarousel() {
    $$("[data-carousel]").forEach(function (root) {
      if (root.__c2Init) return;
      root.__c2Init = true;

      var slides = $$("[data-slide]", root);
      var dots = $("[data-carousel-dots]", root);
      var index = 0;

      slides.forEach(function (slide, i) {
        var dot = make("button");
        dot.type = "button";
        dot.setAttribute("aria-label", "Go to slide " + (i + 1));
        dot.addEventListener("click", function () { go(i); });
        dots.appendChild(dot);
      });

      var buttons = $$("button", dots);

      function go(next) {
        index = (next + slides.length) % slides.length;
        slides.forEach(function (slide, i) {
          slide.hidden = i !== index;
          slide.classList.toggle("is-active", i === index);
        });
        buttons.forEach(function (dot, i) {
          dot.classList.toggle("is-active", i === index);
          dot.setAttribute("aria-current", i === index ? "true" : "false");
        });
      }

      $("[data-carousel-prev]", root).addEventListener("click", function () { go(index - 1); });
      $("[data-carousel-next]", root).addEventListener("click", function () { go(index + 1); });

      root.addEventListener("keydown", function (event) {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          go(index - 1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          go(index + 1);
        }
      });

      go(0);
    });
  }

  /* ----------------------------------------------------------
     popover
     ---------------------------------------------------------- */

  function initPopover() {
    $$("[data-popover]").forEach(function (root) {
      if (root.__c2Init) return;
      root.__c2Init = true;

      var toggle = $("[data-popover-toggle]", root);
      var panel = $("[data-popover-panel]", root);

      function close() {
        panel.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
        elevate(root);
      }

      toggle.addEventListener("click", function () {
        var open = panel.hidden;
        panel.hidden = !open;
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        elevate(root);
        if (open) {
          var first = $("button", panel);
          if (first) first.focus();
        }
      });

      var closeButton = $("[data-popover-close]", root);
      if (closeButton) {
        closeButton.addEventListener("click", function () {
          close();
          toggle.focus();
        });
      }

      document.addEventListener("click", function (event) {
        if (!root.contains(event.target)) close();
      });

      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !panel.hidden) {
          close();
          toggle.focus();
        }
      });
    });
  }

  /* ----------------------------------------------------------
     context menu
     ---------------------------------------------------------- */

  function initContextMenu() {
    var zone = $("[data-context-zone]");
    var menu = $("[data-context-menu]");
    var out = $("[data-context-out]");
    if (!zone || !menu) return;

    function close() {
      menu.hidden = true;
    }

    function open(x, y) {
      menu.hidden = false;
      var width = menu.offsetWidth;
      var height = menu.offsetHeight;
      var left = Math.min(x, window.innerWidth - width - 8);
      var top = Math.min(y, window.innerHeight - height - 8);
      menu.style.setProperty("left", Math.max(8, left) + "px");
      menu.style.setProperty("top", Math.max(8, top) + "px");
      var first = $("[role='menuitem']", menu);
      if (first) first.focus();
    }

    zone.addEventListener("contextmenu", function (event) {
      event.preventDefault();
      open(event.clientX, event.clientY);
    });

    zone.addEventListener("keydown", function (event) {
      if (event.key === "F10" && event.shiftKey) {
        event.preventDefault();
        var rect = zone.getBoundingClientRect();
        open(rect.left + rect.width / 2, rect.top + 24);
      }
    });

    menu.addEventListener("click", function (event) {
      var item = event.target.closest("[data-context-item]");
      if (!item) return;
      out.textContent = item.getAttribute("data-context-item");
      close();
      zone.focus();
    });

    menu.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        close();
        zone.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (!menu.hidden && !menu.contains(event.target) && !zone.contains(event.target)) close();
    });

    document.addEventListener("scroll", close, true);
  }

  /* ----------------------------------------------------------
     bottom sheet
     ---------------------------------------------------------- */

  function initSheet() {
    var sheet = $("[data-sheet]");
    if (!sheet) return;
    var panel = $(".c2-sheet__panel", sheet);
    var lastFocus = null;

    function open(trigger) {
      lastFocus = trigger || document.activeElement;
      sheet.hidden = false;
      if (Sector.dom && Sector.dom.setInert) Sector.dom.setInert(panel, false);
      window.requestAnimationFrame(function () { sheet.classList.add("is-open"); });
      panel.focus({ preventScroll: true });
    }

    function close() {
      sheet.classList.remove("is-open");
      window.setTimeout(function () { sheet.hidden = true; }, 220);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    $$("[data-sheet-open]").forEach(function (button) {
      button.addEventListener("click", function () { open(button); });
    });

    $$("[data-sheet-close]", sheet).forEach(function (button) {
      button.addEventListener("click", close);
    });

    $$("[data-sheet-action]", sheet).forEach(function (button) {
      button.addEventListener("click", function () {
        toast("Sheet action", button.getAttribute("data-sheet-action") + " (demo).", "ok");
        close();
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !sheet.hidden) close();
    });
  }

  /* ----------------------------------------------------------
     lightbox
     ---------------------------------------------------------- */

  function initLightbox() {
    var root = $("[data-lightbox-root]");
    if (!root) return;
    var image = $("[data-lightbox-img]", root);
    var caption = $("[data-lightbox-cap]", root);
    var images = [
      { src: "assets/img/og-cover.png", text: "Sector Admin cover" },
      { src: "assets/img/icon-512.png", text: "Sector mark" },
      { src: "assets/img/icon-192.png", text: "Sector icon" }
    ];
    var index = 0;
    var lastFocus = null;

    function paint() {
      var item = images[index];
      image.src = item.src;
      image.alt = item.text;
      caption.textContent = item.text + " · " + (index + 1) + " / " + images.length;
    }

    function open(next, trigger) {
      lastFocus = trigger || document.activeElement;
      index = next;
      paint();
      root.hidden = false;
      $("[data-lightbox-close]", root).focus({ preventScroll: true });
    }

    function close() {
      root.hidden = true;
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    $$("[data-lightbox]").forEach(function (button) {
      button.addEventListener("click", function () {
        open(Number(button.getAttribute("data-lightbox")), button);
      });
    });

    $("[data-lightbox-prev]", root).addEventListener("click", function () {
      index = (index - 1 + images.length) % images.length;
      paint();
    });
    $("[data-lightbox-next]", root).addEventListener("click", function () {
      index = (index + 1) % images.length;
      paint();
    });
    $$("[data-lightbox-close]", root).forEach(function (button) {
      button.addEventListener("click", close);
    });

    document.addEventListener("keydown", function (event) {
      if (root.hidden) return;
      if (event.key === "Escape") close();
      else if (event.key === "ArrowLeft") {
        index = (index - 1 + images.length) % images.length;
        paint();
      } else if (event.key === "ArrowRight") {
        index = (index + 1) % images.length;
        paint();
      }
    });
  }

  /* ----------------------------------------------------------
     tree table
     ---------------------------------------------------------- */

  function initTreeTable() {
    $$("[data-tree-table]").forEach(function (table) {
      if (table.__c2Init) return;
      table.__c2Init = true;

      var rows = $$("tbody tr[data-level]", table);

      function apply() {
        rows.forEach(function (row) {
          var parent = row.getAttribute("data-parent");
          var visible = true;
          while (parent) {
            var parentRow = table.querySelector('tr[data-row-id="' + parent + '"]');
            if (!parentRow) break;
            var toggle = parentRow.querySelector("[data-tree-table-toggle]");
            if (!toggle || toggle.getAttribute("aria-expanded") !== "true") {
              visible = false;
              break;
            }
            parent = parentRow.getAttribute("data-parent");
          }
          row.hidden = !visible;
        });
      }

      table.addEventListener("click", function (event) {
        var toggle = event.target.closest("[data-tree-table-toggle]");
        if (!toggle) return;
        var open = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", open ? "false" : "true");
        var icon = toggle.querySelector(".ico");
        setIcon(icon, open ? "chevron-right" : "chevron-down");
        apply();
      });

      apply();
    });
  }

  /* ----------------------------------------------------------
     virtual list
     ---------------------------------------------------------- */

  function initVirtualList() {
    var root = $("[data-vlist]");
    if (!root) return;
    var spacer = $("[data-vlist-spacer]", root);
    var windowEl = $("[data-vlist-window]", root);
    var status = $("[data-vlist-status]");
    var total = 1000;
    var rowHeight = 36;
    var buffer = 3;
    var scheduled = false;

    spacer.style.setProperty("height", total * rowHeight + "px");

    function render() {
      var start = Math.max(0, Math.floor(root.scrollTop / rowHeight) - buffer);
      var visible = Math.ceil(root.clientHeight / rowHeight) + buffer * 2;
      var end = Math.min(total, start + visible);
      windowEl.style.setProperty("transform", "translateY(" + start * rowHeight + "px)");
      windowEl.innerHTML = "";
      for (var i = start; i < end; i += 1) {
        var row = make("div", "c2-vrow");
        row.appendChild(make("b", null, "EVT-" + String(i + 1).padStart(4, "0")));
        row.appendChild(make("span", null, "SECTOR 0" + ((i % 5) + 1)));
        windowEl.appendChild(row);
      }
      status.textContent = "Showing rows " + (start + 1) + "\u2013" + end + " of " + total;
    }

    root.addEventListener("scroll", function () {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(function () {
        scheduled = false;
        render();
      });
    });

    render();
  }

  /* ----------------------------------------------------------
     infinite scroll
     ---------------------------------------------------------- */

  function initInfinite() {
    var root = $("[data-infinite]");
    if (!root) return;
    var list = $("[data-infinite-list]", root);
    var sentinel = $("[data-infinite-sentinel]", root);
    var status = $("[data-infinite-status]");
    var total = 60;
    var loaded = 0;
    var busy = false;

    function load() {
      if (busy || loaded >= total) return;
      busy = true;
      setTimeout(function () {
        var limit = Math.min(total, loaded + 12);
        for (var i = loaded; i < limit; i += 1) {
          var item = make("div", "c2-infinite__item");
          item.appendChild(make("span", null, "LOG-" + String(i + 1).padStart(3, "0")));
          item.appendChild(make("span", null, i % 3 === 0 ? "WARN" : "OK"));
          list.appendChild(item);
        }
        loaded = limit;
        status.textContent = loaded + " records loaded";
        busy = false;
        if (loaded >= total) {
          sentinel.innerHTML = "";
          sentinel.appendChild(make("span", null, "End of feed \u00b7 " + total + " records"));
        }
        if (root.scrollHeight <= root.clientHeight + 4 && loaded < total) load();
      }, 180);
    }

    root.addEventListener("scroll", function () {
      if (root.scrollTop + root.clientHeight >= root.scrollHeight - 40) load();
    });

    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) load();
        });
      }, { root: root, rootMargin: "40px" });
      observer.observe(sentinel);
    }

    load();
  }

  /* ----------------------------------------------------------
     inline edit
     ---------------------------------------------------------- */

  function initInlineEdit() {
    var table = $("[data-inline-table]");
    if (!table) return;
    var out = $("[data-inline-out]");
    var active = null;

    table.addEventListener("click", function (event) {
      var cell = event.target.closest("[data-inline]");
      if (!cell || cell === active || $("input", cell)) return;
      active = cell;
      var original = cell.getAttribute("data-inline");
      var input = make("input", "c2-inline-input");
      input.type = "text";
      input.value = original;
      input.setAttribute("aria-label", "Edit value");
      cell.textContent = "";
      cell.appendChild(input);
      input.focus();
      input.select();

      var done = false;
      function commit(save) {
        if (done) return;
        done = true;
        var value = save ? input.value.trim() : original;
        if (!value) value = original;
        cell.textContent = value;
        cell.setAttribute("data-inline", value);
        out.textContent = save ? "Saved \u201c" + value + "\u201d" : "Edit cancelled";
        active = null;
      }

      input.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
          event.preventDefault();
          commit(true);
        } else if (event.key === "Escape") {
          event.preventDefault();
          commit(false);
        }
      });
      input.addEventListener("blur", function () { commit(true); });
    });
  }

  /* ----------------------------------------------------------
     column resize
     ---------------------------------------------------------- */

  function initColumnResize() {
    $$("[data-resize-table]").forEach(function (table) {
      if (table.__c2Init) return;
      table.__c2Init = true;

      var out = $("[data-resize-out]");
      var drag = null;

      table.querySelectorAll("[data-col-resize]").forEach(function (handle) {
        handle.addEventListener("pointerdown", function (event) {
          var th = handle.closest("th");
          drag = { th: th, startX: event.clientX, width: th.offsetWidth };
          handle.setPointerCapture(event.pointerId);
          event.preventDefault();
        });

        handle.addEventListener("pointermove", function (event) {
          if (!drag) return;
          var next = Math.max(80, drag.width + event.clientX - drag.startX);
          drag.th.style.width = next + "px";
          if (out) out.textContent = "Column width " + Math.round(next) + "px";
        });

        handle.addEventListener("pointerup", function (event) {
          if (!drag) return;
          drag = null;
          if (handle.releasePointerCapture) handle.releasePointerCapture(event.pointerId);
        });
      });
    });
  }

  /* ----------------------------------------------------------
     row grouping
     ---------------------------------------------------------- */

  function initGrouping() {
    $$("[data-group-table]").forEach(function (table) {
      if (table.__c2Init) return;
      table.__c2Init = true;

      table.addEventListener("click", function (event) {
        var toggle = event.target.closest("[data-group-toggle]");
        if (!toggle) return;
        var head = toggle.closest("[data-group-head]");
        var group = head.getAttribute("data-group-head");
        var open = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", open ? "false" : "true");
        $$('tr[data-group="' + group + '"]', table).forEach(function (row) {
          row.hidden = open;
        });
        setIcon(toggle.querySelector(".ico"), open ? "chevron-right" : "chevron-down");
      });
    });
  }

  /* ----------------------------------------------------------
     filter builder
     ---------------------------------------------------------- */

  function initFilters() {
    var root = $("[data-filters]");
    if (!root) return;
    var rows = $("[data-filter-rows]", root);
    var add = $("[data-filter-add]", root);
    var apply = $("[data-filter-apply]", root);
    var query = $("[data-filter-query]", root);
    var count = $("[data-filter-count]", root);

    var fields = [
      { id: "operator", label: "OPERATOR" },
      { id: "sector", label: "SECTOR" },
      { id: "status", label: "STATUS" }
    ];
    var data = [
      { operator: "K. VOSS", sector: "SECTOR 01", status: "online" },
      { operator: "M. OKADA", sector: "SECTOR 02", status: "online" },
      { operator: "R. SANTOS", sector: "SECTOR 04", status: "degraded" },
      { operator: "J. REYES", sector: "SECTOR 01", status: "offline" },
      { operator: "A. NOVAK", sector: "SECTOR 05", status: "online" }
    ];

    function makeRow(field, operator, value) {
      var row = make("div", "c2-filter-row");
      var fieldSelect = make("select", "select");
      fieldSelect.setAttribute("aria-label", "Field");
      fields.forEach(function (item) {
        var option = make("option", null, item.label);
        option.value = item.id;
        if (item.id === field) option.selected = true;
        fieldSelect.appendChild(option);
      });

      var opSelect = make("select", "select");
      opSelect.setAttribute("aria-label", "Operator");
      [["contains", "CONTAINS"], ["equals", "EQUALS"], ["not", "NOT EQUAL"]].forEach(function (pair) {
        var option = make("option", null, pair[1]);
        option.value = pair[0];
        if (pair[0] === operator) option.selected = true;
        opSelect.appendChild(option);
      });

      var input = make("input", "input");
      input.type = "text";
      input.value = value || "";
      input.setAttribute("aria-label", "Value");
      input.placeholder = "Value";

      var remove = make("button", "icon-btn", "\u00d7");
      remove.type = "button";
      remove.setAttribute("aria-label", "Remove condition");
      remove.addEventListener("click", function () {
        row.remove();
        run();
      });

      row.appendChild(fieldSelect);
      row.appendChild(opSelect);
      row.appendChild(input);
      row.appendChild(remove);
      rows.appendChild(row);
      return { row: row, field: fieldSelect, op: opSelect, value: input };
    }

    function collect() {
      return $$(".c2-filter-row", rows).map(function (row) {
        return {
          field: $("select", row).value,
          op: $$("select", row)[1].value,
          value: $("input", row).value.trim()
        };
      }).filter(function (item) { return item.value; });
    }

    function matches(item, filters) {
      return filters.every(function (filter) {
        var actual = String(item[filter.field] || "").toLowerCase();
        var expected = filter.value.toLowerCase();
        if (filter.op === "equals") return actual === expected;
        if (filter.op === "not") return actual !== expected;
        return actual.indexOf(expected) !== -1;
      });
    }

    function run() {
      var filters = collect();
      query.textContent = JSON.stringify(filters, null, 2);
      var hit = data.filter(function (item) { return matches(item, filters); }).length;
      count.textContent = hit + " of " + data.length + " records match";
    }

    add.addEventListener("click", function () {
      makeRow("operator", "contains", "");
      run();
    });

    apply.addEventListener("click", run);

    rows.addEventListener("input", function () {
      query.textContent = JSON.stringify(collect(), null, 2);
    });

    makeRow("status", "equals", "online");
    run();
  }

  /* ----------------------------------------------------------
     split panes
     ---------------------------------------------------------- */

  function initSplit() {
    $$("[data-split]").forEach(function (root) {
      if (root.__c2Init) return;
      root.__c2Init = true;

      var handle = $("[data-split-handle]", root);
      var dragging = false;

      function set(percent) {
        var value = Math.max(20, Math.min(80, Math.round(percent)));
        root.style.setProperty("--split", String(value));
        handle.setAttribute("aria-valuenow", String(value));
      }

      function move(event) {
        if (!dragging) return;
        var rect = root.getBoundingClientRect();
        set(((event.clientX - rect.left) / rect.width) * 100);
      }

      handle.addEventListener("pointerdown", function (event) {
        dragging = true;
        handle.setPointerCapture(event.pointerId);
        event.preventDefault();
      });
      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", function () { dragging = false; });
      handle.addEventListener("pointercancel", function () { dragging = false; });

      handle.addEventListener("keydown", function (event) {
        var current = Number(handle.getAttribute("aria-valuenow"));
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          set(current - 5);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          set(current + 5);
        } else if (event.key === "Home") {
          event.preventDefault();
          set(20);
        } else if (event.key === "End") {
          event.preventDefault();
          set(80);
        }
      });

      set(50);
    });
  }

  /* ----------------------------------------------------------
     onboarding tour
     ---------------------------------------------------------- */

  function initTour() {
    var root = $("[data-tour]");
    if (!root) return;
    var card = $(".c2-tour__card", root);
    var stepLabel = $("[data-tour-step]", root);
    var title = $("[data-tour-title]", root);
    var text = $("[data-tour-text]", root);
    var next = $("[data-tour-next]", root);
    var prev = $("[data-tour-prev]", root);
    var skip = $("[data-tour-skip]", root);
    var status = $("[data-tour-status]");
    var steps = [
      { target: '[data-tour-target="combo"]', title: "Searchable select", text: "Type to filter operators, then use arrow keys and Enter." },
      { target: '[data-tour-target="tree"]', title: "Tree view", text: "Expand branches and select a node. The structure is announced through ARIA." },
      { target: '[data-tour-target="filters"]', title: "Filter builder", text: "Add conditions, choose an operator and apply the query." }
    ];
    var index = 0;
    var current = null;

    function place() {
      if (!current) return;
      var rect = current.getBoundingClientRect();
      var width = card.offsetWidth || 320;
      var height = card.offsetHeight || 170;
      var left = Math.max(12, Math.min(window.innerWidth - width - 12, rect.left));
      var top = rect.bottom + 12;
      if (top + height > window.innerHeight - 12) top = Math.max(12, rect.top - height - 12);
      root.style.setProperty("left", left + "px");
      root.style.setProperty("top", top + "px");
    }

    function paint() {
      var step = steps[index];
      if (current) current.classList.remove("is-tour-target");
      current = $(step.target);
      if (current) {
        current.classList.add("is-tour-target");
        if (current.scrollIntoView) current.scrollIntoView({ block: "center", behavior: "instant" });
      }
      stepLabel.textContent = "STEP " + (index + 1) + " / " + steps.length;
      title.textContent = step.title;
      text.textContent = step.text;
      prev.disabled = index === 0;
      next.textContent = index === steps.length - 1 ? "Done" : "Next";
      status.textContent = "Tour: step " + (index + 1) + " of " + steps.length;
      window.requestAnimationFrame(place);
    }

    function start() {
      index = 0;
      root.hidden = false;
      paint();
      card.focus({ preventScroll: true });
    }

    function finish(message) {
      if (current) current.classList.remove("is-tour-target");
      current = null;
      root.hidden = true;
      status.textContent = message || "Tour complete";
      toast("Tour", message || "Guided tour complete.", "ok");
    }

    $$("[data-tour-start], [data-tour-start2]").forEach(function (button) {
      button.addEventListener("click", start);
    });

    next.addEventListener("click", function () {
      if (index === steps.length - 1) {
        finish();
        return;
      }
      index += 1;
      paint();
    });

    prev.addEventListener("click", function () {
      if (index > 0) {
        index -= 1;
        paint();
      }
    });

    skip.addEventListener("click", function () { finish("Tour skipped"); });

    document.addEventListener("keydown", function (event) {
      if (root.hidden) return;
      if (event.key === "Escape") finish("Tour dismissed");
      else if (event.key === "ArrowRight") {
        index = Math.min(steps.length - 1, index + 1);
        paint();
      } else if (event.key === "ArrowLeft") {
        index = Math.max(0, index - 1);
        paint();
      }
    });
  }

  /* ----------------------------------------------------------
     cookie consent
     ---------------------------------------------------------- */

  function initCookie() {
    var root = $("[data-cookie]");
    if (!root) return;
    var out = $("[data-cookie-out]");
    var key = "sector.c2.cookie";

    function paint() {
      var stored = readStored(key);
      root.hidden = !!stored;
      if (out) out.textContent = stored ? "Stored choice: " + stored : "No choice stored";
    }

    function choose(value) {
      writeStored(key, value);
      root.hidden = true;
      paint();
      toast("Cookie notice", value === "accepted" ? "Preferences accepted locally." : "Optional storage declined.", value === "accepted" ? "ok" : "warn");
    }

    $("[data-cookie-accept]", root).addEventListener("click", function () { choose("accepted"); });
    $("[data-cookie-decline]", root).addEventListener("click", function () { choose("declined"); });

    var reset = $("[data-cookie-reset]");
    if (reset) {
      reset.addEventListener("click", function () {
        removeStored(key);
        paint();
        root.hidden = false;
        toast("Cookie notice", "Choice cleared. The banner is visible again.", "accent");
      });
    }

    paint();
  }

  /* ----------------------------------------------------------
     chat widget
     ---------------------------------------------------------- */

  function initChat() {
    var root = $("[data-chat]");
    if (!root) return;
    var toggle = $("[data-chat-toggle]");
    var badge = $("[data-chat-badge]");
    var log = $("[data-chat-log]", root);
    var form = $("[data-chat-form]", root);
    var input = $("[data-chat-input]", root);

    function open() {
      root.hidden = false;
      if (badge) badge.hidden = true;
      toggle.setAttribute("aria-expanded", "true");
      input.focus({ preventScroll: true });
    }

    function close() {
      root.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus({ preventScroll: true });
    }

    function append(text, who) {
      var message = make("div", "c2-chat__msg c2-chat__msg--" + who);
      message.appendChild(make("span", null, text));
      log.appendChild(message);
      log.scrollTop = log.scrollHeight;
    }

    function reply(text) {
      var lower = text.toLowerCase();
      var answer = "Acknowledged. A human operator will pick this up (demo).";
      if (lower.indexOf("status") !== -1) answer = "All systems nominal. 3 relays online, 1 degraded.";
      else if (lower.indexOf("invoice") !== -1 || lower.indexOf("billing") !== -1) answer = "Billing exports are available from the invoices page.";
      else if (lower.indexOf("help") !== -1) answer = "Try the Page Index for a map of every template page.";
      window.setTimeout(function () {
        append(answer, "bot");
        if (root.hidden) {
          if (badge) badge.hidden = false;
        }
      }, 360);
    }

    toggle.addEventListener("click", function () {
      if (root.hidden) open();
      else close();
    });

    var opener = $("[data-chat-open]");
    if (opener) opener.addEventListener("click", open);
    $("[data-chat-close]", root).addEventListener("click", close);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var text = input.value.trim();
      if (!text) return;
      append(text, "user");
      input.value = "";
      reply(text);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !root.hidden) close();
    });
  }

  /* ----------------------------------------------------------
     comments
     ---------------------------------------------------------- */

  function initComments() {
    var form = $("[data-comment-form]");
    if (!form) return;
    var list = $("[data-comment-list]");
    var input = $("[data-comment-input]");

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var text = input.value.trim();
      if (!text) return;
      var item = make("li", "c2-comment");
      var avatar = make("span", "c2-comment__avatar", "YOU");
      avatar.setAttribute("aria-hidden", "true");
      var body = make("div");
      var head = make("strong", null, "YOU ");
      head.appendChild(make("span", "mono dim", "JUST NOW"));
      body.appendChild(head);
      body.appendChild(make("p", null, text));
      item.appendChild(avatar);
      item.appendChild(body);
      list.appendChild(item);
      input.value = "";
      toast("Comment posted", "Added to the local thread (demo).", "ok");
    });
  }

  /* ----------------------------------------------------------
     map
     ---------------------------------------------------------- */

  function initMap() {
    var root = $("[data-map]");
    if (!root) return;
    var canvas = $("[data-map-canvas]", root);
    var status = $("[data-map-status]", root);
    var zoom = 1;
    var x = 0;
    var y = 0;
    var drag = null;

    function sync() {
      canvas.style.setProperty("--map-zoom", String(zoom));
      canvas.style.setProperty("--map-x", x + "px");
      canvas.style.setProperty("--map-y", y + "px");
    }

    $$("[data-map-zoom]", root).forEach(function (button) {
      button.addEventListener("click", function () {
        zoom = Math.max(0.7, Math.min(2.2, zoom + Number(button.getAttribute("data-map-zoom")) * 0.15));
        sync();
        status.textContent = "Zoom " + Math.round(zoom * 100) + "%";
      });
    });

    $("[data-map-reset]", root).addEventListener("click", function () {
      zoom = 1;
      x = 0;
      y = 0;
      sync();
      status.textContent = "View reset. Drag to pan.";
    });

    $$("[data-map-marker]", root).forEach(function (marker) {
      marker.addEventListener("click", function () {
        $$("[data-map-marker]", root).forEach(function (item) { item.classList.remove("is-active"); });
        marker.classList.add("is-active");
        status.textContent = "Selected " + marker.getAttribute("data-map-marker");
      });
    });

    root.addEventListener("pointerdown", function (event) {
      if (event.target.closest("[data-map-marker]") || event.target.closest(".c2-map__tools")) return;
      drag = { x: event.clientX, y: event.clientY, originX: x, originY: y };
      root.classList.add("is-dragging");
      root.setPointerCapture(event.pointerId);
    });

    root.addEventListener("pointermove", function (event) {
      if (!drag) return;
      x = Math.max(-140, Math.min(140, drag.originX + event.clientX - drag.x));
      y = Math.max(-140, Math.min(140, drag.originY + event.clientY - drag.y));
      sync();
    });

    root.addEventListener("pointerup", function () {
      drag = null;
      root.classList.remove("is-dragging");
    });

    root.addEventListener("pointercancel", function () {
      drag = null;
      root.classList.remove("is-dragging");
    });

    sync();
  }

  /* ----------------------------------------------------------
     canvas feed player
     ---------------------------------------------------------- */

  function initFeed() {
    var canvas = $("[data-feed]");
    if (!canvas) return;
    var toggle = $("[data-feed-toggle]");
    var seek = $("[data-feed-seek]");
    var output = $("[data-feed-time]");
    var ctx = canvas.getContext("2d");
    var progress = 0;
    var playing = false;
    var last = 0;
    var frame = 0;

    function colors() {
      var styles = window.getComputedStyle(canvas);
      return {
        accent: styles.getPropertyValue("--accent").trim() || "#ffc400",
        line: styles.getPropertyValue("--line").trim() || "#2e3036",
        dim: styles.getPropertyValue("--dim").trim() || "#8a8b83",
        bg: styles.getPropertyValue("--bg-2").trim() || "#0b0c0e"
      };
    }

    function draw(time) {
      var palette = colors();
      var width = canvas.width;
      var height = canvas.height;
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = palette.line;
      ctx.lineWidth = 1;
      for (var gx = 0; gx < width; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (var gy = 0; gy < height; gy += 30) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      var bars = 56;
      var step = width / bars;
      var phase = (time || 0) / 400 + progress / 6;
      for (var i = 0; i < bars; i += 1) {
        var level = (Math.sin(i * 0.55 + phase) + Math.sin(i * 0.17 - phase * 1.4)) / 2;
        var barHeight = Math.max(4, Math.abs(level) * (height - 40));
        ctx.fillStyle = i / bars < progress / 100 ? palette.accent : palette.line;
        ctx.fillRect(i * step + 2, height - 16 - barHeight, Math.max(2, step - 4), barHeight);
      }

      ctx.fillStyle = palette.dim;
      ctx.font = "11px monospace";
      ctx.fillText("SIGNAL FEED · " + Math.round(progress) + "%", 10, 18);
    }

    function loop(timestamp) {
      if (!playing) return;
      if (!last) last = timestamp;
      var delta = timestamp - last;
      last = timestamp;
      progress = Math.min(100, progress + delta * 0.006);
      seek.value = String(progress);
      output.textContent = Math.round(progress) + "%";
      draw(timestamp);
      if (progress >= 100) {
        playing = false;
        toggle.setAttribute("aria-pressed", "false");
        setIcon(toggle.querySelector(".ico"), "play");
        toggle.lastChild.textContent = "Play";
        return;
      }
      frame = window.requestAnimationFrame(loop);
    }

    function togglePlay() {
      playing = !playing;
      toggle.setAttribute("aria-pressed", playing ? "true" : "false");
      setIcon(toggle.querySelector(".ico"), playing ? "pause" : "play");
      toggle.lastChild.textContent = playing ? "Pause" : "Play";
      if (playing) {
        if (progress >= 100) progress = 0;
        last = 0;
        frame = window.requestAnimationFrame(loop);
      } else {
        window.cancelAnimationFrame(frame);
        draw(0);
      }
    }

    toggle.addEventListener("click", togglePlay);

    seek.addEventListener("input", function () {
      progress = Number(seek.value);
      output.textContent = Math.round(progress) + "%";
      draw(0);
    });

    output.textContent = "0%";
    draw(0);
  }

  /* ----------------------------------------------------------
     init
     ---------------------------------------------------------- */

  function init() {
    initCombobox();
    initTags();
    initDatepickers();
    initRange();
    initStepper();
    initPhone();
    initOtp();
    initPassword();
    initRating();
    initRte();
    initSignature();
    initCropper();
    initTree();
    initMenu();
    initWizard();
    initCarousel();
    initPopover();
    initContextMenu();
    initSheet();
    initLightbox();
    initTreeTable();
    initVirtualList();
    initInfinite();
    initInlineEdit();
    initColumnResize();
    initGrouping();
    initFilters();
    initSplit();
    initTour();
    initCookie();
    initChat();
    initComments();
    initMap();
    initFeed();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  Sector.components2 = { init: init };
})();
