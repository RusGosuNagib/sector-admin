/* ============================================================
   Sector UI :: course layer
   Reading progress, article TOC, code blocks, quizzes and local
   course progress. Optional: the admin core does not need it.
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

  function readJson(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function removeKey(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* storage unavailable */
    }
  }

  function toast(title, message, type) {
    if (typeof window.sectorToast === "function") {
      window.sectorToast(title, message, type || "accent");
    }
  }

  /* ----------------------------------------------------------
     reading progress
     ---------------------------------------------------------- */

  function initReadbar() {
    var bar = $("[data-readbar]");
    if (!bar) return;
    var fill = $("[data-readbar-fill]", bar);
    var scheduled = false;

    function update() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - doc.clientHeight;
      var top = window.scrollY || doc.scrollTop || 0;
      var percent = max > 0 ? Math.min(100, Math.max(0, (top / max) * 100)) : 100;
      if (fill) fill.style.setProperty("--v", percent.toFixed(2));
      bar.setAttribute("aria-valuenow", String(Math.round(percent)));
      bar.classList.toggle("is-complete", percent >= 99.5);
      scheduled = false;
    }

    function schedule() {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
  }

  function initReadbarDemo() {
    var bar = $("[data-readbar-demo]");
    if (!bar) return;
    var fill = $("[data-readbar-demo-fill]", bar);
    var label = $("[data-readbar-demo-label]");

    $$("[data-readbar-demo-value]").forEach(function (button) {
      button.addEventListener("click", function () {
        var value = Number(button.getAttribute("data-readbar-demo-value"));
        if (fill) fill.style.setProperty("--v", String(value));
        bar.setAttribute("aria-valuenow", String(value));
        bar.classList.toggle("is-complete", value >= 100);
        if (label) label.textContent = value + "% прочитано";
      });
    });
  }

  /* ----------------------------------------------------------
     article table of contents
     ---------------------------------------------------------- */

  function initToc() {
    var targets = $$("[data-toc-target]");
    if (!targets.length) return;
    var links = $$("[data-toc] a, [data-toc-mobile] a");
    var mobile = $("[data-toc-mobile]");

    function active(hash) {
      links.forEach(function (link) {
        var on = link.getAttribute("href") === "#" + hash;
        link.classList.toggle("is-active", on);
        if (on) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }

    targets.forEach(function (target) {
      if (!target.id) target.id = target.getAttribute("data-toc-target");
    });

    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        var visible = entries
          .filter(function (entry) { return entry.isIntersecting; })
          .sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; });
        if (visible.length) active(visible[visible.length - 1].target.id);
      }, { rootMargin: "0px 0px -70% 0px", threshold: 0 });
      targets.forEach(function (target) { observer.observe(target); });
    }

    if (mobile) {
      links.forEach(function (link) {
        if (!mobile.contains(link)) return;
        link.addEventListener("click", function () {
          if (window.matchMedia("(max-width: 980px)").matches) mobile.removeAttribute("open");
        });
      });
    }

    active(targets[0].id);
  }

  /* ----------------------------------------------------------
     large code blocks
     ---------------------------------------------------------- */

  function copyText(text, done) {
    function fallback() {
      var area = make("textarea", "sr-only");
      area.value = text;
      area.setAttribute("readonly", "");
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      area.remove();
      done(ok);
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
    } else {
      fallback();
    }
  }

  function initCodeBlocks() {
    $$("[data-code-block]").forEach(function (root) {
      if (root.__courseInit) return;
      root.__courseInit = true;

      var code = $("code", root);
      var button = $("[data-code-copy]", root);
      var status = $("[data-code-status]", root);
      if (!code || !button) return;

      var raw = code.textContent.replace(/^\n+|\n+$/g, "");
      if (root.classList.contains("code-block--lines")) {
        code.textContent = "";
        raw.split("\n").forEach(function (line) {
          code.appendChild(make("span", "code-line", line || " "));
        });
      }

      var label = button.textContent;
      var timer = 0;

      button.addEventListener("click", function () {
        copyText(raw, function (ok) {
          button.textContent = ok ? "Скопировано" : "Не удалось";
          button.setAttribute("aria-label", ok ? "Скопировано" : "Не удалось скопировать код");
          button.classList.toggle("is-copied", ok);
          if (status) status.textContent = ok ? "Код скопирован в буфер обмена." : "Не удалось скопировать код.";
          window.clearTimeout(timer);
          timer = window.setTimeout(function () {
            button.textContent = label;
            button.setAttribute("aria-label", "Копировать код");
            button.classList.remove("is-copied");
            if (status) status.textContent = "";
          }, 1500);
        });
      });
    });
  }

  /* ----------------------------------------------------------
     quizzes
     ---------------------------------------------------------- */

  function initQuizzes() {
    $$("[data-quiz]").forEach(function (root) {
      if (root.__courseInit) return;
      root.__courseInit = true;

      var id = root.getAttribute("data-quiz-id") || "quiz";
      var inputs = $$("input", root);
      var labels = $$(".quiz__option", root);
      var result = $("[data-quiz-result]", root);
      var explanation = $("[data-quiz-explanation]", root);
      var check = $("[data-quiz-check]", root);
      var correct = (root.getAttribute("data-answer") || "")
        .split(",")
        .map(function (value) { return Number(value.trim()); })
        .filter(function (value) { return !isNaN(value); });
      var multiple = root.hasAttribute("data-multiple");
      var storageKey = "sector.course.quiz." + id;

      if (check && !multiple) check.hidden = true;

      function optionText(value) {
        var input = inputs.filter(function (item) { return Number(item.value) === value; })[0];
        if (!input) return String(value);
        return input.closest(".quiz__option").textContent.trim();
      }

      function clear() {
        labels.forEach(function (label) {
          label.classList.remove("is-selected", "is-correct", "is-wrong", "is-revealed");
        });
        inputs.forEach(function (input) { input.removeAttribute("aria-invalid"); });
        if (result) {
          result.textContent = "";
          result.className = "quiz__result";
        }
        if (explanation) explanation.hidden = true;
      }

      function selectedValues() {
        return inputs.filter(function (input) { return input.checked; }).map(function (input) {
          return Number(input.value);
        });
      }

      function grade(save) {
        var selected = selectedValues();
        if (!selected.length) return;
        clear();

        var ok = selected.length === correct.length && selected.every(function (value) {
          return correct.indexOf(value) !== -1;
        });

        selected.forEach(function (value) {
          var input = inputs.filter(function (item) { return Number(item.value) === value; })[0];
          var label = input ? input.closest(".quiz__option") : null;
          if (!label) return;
          label.classList.add("is-selected");
          if (ok) label.classList.add("is-correct");
          else {
            label.classList.add("is-wrong");
            input.setAttribute("aria-invalid", "true");
          }
        });

        if (!ok) {
          correct.forEach(function (value) {
            var input = inputs.filter(function (item) { return Number(item.value) === value; })[0];
            if (input) input.closest(".quiz__option").classList.add("is-revealed");
          });
        }

        if (result) {
          result.className = "quiz__result " + (ok ? "is-ok" : "is-bad");
          result.textContent = ok
            ? "Верно."
            : "Неверно. Правильный ответ: " + correct.map(optionText).join("; ") + ".";
        }
        if (explanation) explanation.hidden = false;
        root.setAttribute("data-quiz-state", ok ? "correct" : "wrong");

        if (save) writeJson(storageKey, { selected: selected, ok: ok });
        document.dispatchEvent(new CustomEvent("course:quiz", {
          detail: { id: id, selected: selected, correct: ok }
        }));
      }

      inputs.forEach(function (input) {
        input.addEventListener("change", function () {
          if (!multiple) {
            grade(true);
            return;
          }
          labels.forEach(function (label) {
            var field = $("input", label);
            label.classList.toggle("is-selected", !!(field && field.checked));
          });
          if (result) {
            result.textContent = "";
            result.className = "quiz__result";
          }
          if (explanation) explanation.hidden = true;
          labels.forEach(function (label) {
            label.classList.remove("is-correct", "is-wrong", "is-revealed");
          });
          inputs.forEach(function (item) { item.removeAttribute("aria-invalid"); });
        });
      });

      if (check) {
        check.addEventListener("click", function () {
          if (!selectedValues().length) {
            if (result) {
              result.textContent = "Выберите хотя бы один вариант.";
              result.className = "quiz__result";
            }
            return;
          }
          grade(true);
        });
      }

      var saved = readJson(storageKey, null);
      if (saved && Array.isArray(saved.selected)) {
        inputs.forEach(function (input) {
          input.checked = saved.selected.indexOf(Number(input.value)) !== -1;
        });
        grade(false);
      }
    });
  }

  /* ----------------------------------------------------------
     course progress
     ---------------------------------------------------------- */

  function initProgress() {
    var root = $("[data-course-progress]");
    if (!root) return;
    var total = Number(root.getAttribute("data-total") || 0);
    var storageKey = "sector.course.progress";
    var complete = $("[data-course-complete]", root);
    var reset = $("[data-progress-reset]", root);
    var label = $("[data-progress-label]", root);
    var count = $("[data-progress-count]", root);
    var bar = $("[data-progress-bar]", root);
    var fill = $("[data-progress-fill]", root);

    var known = {};
    $$("[data-lesson-id]").forEach(function (link) {
      known[link.getAttribute("data-lesson-id")] = true;
    });

    var completed = (readJson(storageKey, []) || []).filter(function (id) {
      return known[id];
    });

    function currentLesson() {
      return root.getAttribute("data-current-lesson") || "";
    }

    function has(id) {
      return completed.indexOf(id) !== -1;
    }

    function setCurrent(id) {
      root.setAttribute("data-current-lesson", id);
      $$("[data-lesson-id]").forEach(function (link) {
        var on = link.getAttribute("data-lesson-id") === id;
        link.classList.toggle("is-active", on);
        if (on) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      });
      paint();
    }

    function paint() {
      var percent = total ? Math.round((completed.length / total) * 100) : 0;
      if (label) label.textContent = percent + "%";
      if (count) count.textContent = completed.length + " / " + total;
      if (bar) bar.setAttribute("aria-valuenow", String(percent));
      if (fill) fill.style.setProperty("--v", String(percent));

      var current = currentLesson();
      if (complete) {
        var done = has(current);
        complete.setAttribute("aria-pressed", done ? "true" : "false");
        complete.textContent = done ? "Пройдено" : "Отметить пройденным";
      }

      $$("[data-lesson-id]").forEach(function (link) {
        var id = link.getAttribute("data-lesson-id");
        var state = $("[data-lesson-state]", link);
        var isDone = has(id);
        link.classList.toggle("lesson-link--done", isDone);
        if (!state) return;
        if (isDone) state.textContent = "Пройден";
        else if (id === current) state.textContent = "Текущий";
        else state.textContent = "Не пройден";
      });

      $$("[data-module]").forEach(function (module) {
        var ids = {};
        $$("[data-lesson-id]", module).forEach(function (link) {
          ids[link.getAttribute("data-lesson-id")] = true;
        });
        var moduleIds = Object.keys(ids);
        var moduleDone = moduleIds.filter(has).length;
        var modulePercent = moduleIds.length ? Math.round((moduleDone / moduleIds.length) * 100) : 0;
        $$("[data-module-fill]").forEach(function (element) {
          element.style.setProperty("--v", String(modulePercent));
        });
        $$("[data-module-bar]").forEach(function (element) {
          element.setAttribute("aria-valuenow", String(modulePercent));
        });
        var moduleCount = $("[data-module-count]", module);
        if (moduleCount) moduleCount.textContent = moduleDone + " / " + moduleIds.length + " шагов";
      });

      document.dispatchEvent(new CustomEvent("course:progress", {
        detail: { done: completed.length, total: total, percent: percent }
      }));
    }

    if (complete) {
      complete.addEventListener("click", function () {
        var id = currentLesson();
        if (!id) return;
        if (has(id)) completed = completed.filter(function (item) { return item !== id; });
        else completed.push(id);
        writeJson(storageKey, completed);
        paint();
      });
    }

    if (reset) {
      reset.addEventListener("click", function () {
        if (!window.confirm("Сбросить прогресс курса? Это действие нельзя отменить.")) return;
        completed = [];
        removeKey(storageKey);
        paint();
        toast("Прогресс сброшен", "Все отметки удалены из localStorage.", "warn");
      });
    }

    $$("[data-lesson-id]").forEach(function (link) {
      if (link.classList.contains("lesson-link--locked")) return;
      link.addEventListener("click", function () {
        setCurrent(link.getAttribute("data-lesson-id"));
      });
    });

    paint();
  }

  /* ----------------------------------------------------------
     mobile lesson navigation
     ---------------------------------------------------------- */

  function initLessonNav() {
    var details = $("[data-lesson-nav]");
    if (!details) return;
    var query = window.matchMedia("(min-width: 981px)");

    function sync() {
      details.open = query.matches;
    }

    sync();
    if (query.addEventListener) query.addEventListener("change", sync);
    else if (query.addListener) query.addListener(sync);
  }

  /* ----------------------------------------------------------
     init
     ---------------------------------------------------------- */

  function init() {
    initReadbar();
    initReadbarDemo();
    initToc();
    initCodeBlocks();
    initQuizzes();
    initProgress();
    initLessonNav();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  Sector.course = { init: init };
})();
