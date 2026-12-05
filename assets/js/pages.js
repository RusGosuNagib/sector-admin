/* ============================================================
   Sector UI :: page-specific demo logic
   Settings, activity and notification-center pages.
   ============================================================ */

(function () {
  "use strict";

  var Sector = window.Sector = window.Sector || {};
  var dom = Sector.dom || {};
  var $ = dom.$;
  var $$ = dom.$$;

  var PROFILE_KEY = "sector.profile";
  var TOKEN_KEY = "sector.apiTokens";

  function read(key, fallback) {
    try {
      var value = JSON.parse(localStorage.getItem(key) || "null");
      return value == null ? fallback : value;
    } catch {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable */
    }
  }

  function toast(title, message, type) {
    if (typeof Sector.toast === "function") Sector.toast(title, message, type || "ok");
  }

  function formatDate(value) {
    if (Sector.i18n) return Sector.i18n.formatDate(value, { day: "2-digit", month: "short", year: "numeric" });
    return new Date(value).toISOString().slice(0, 10);
  }

  function randomToken() {
    if (window.crypto && window.crypto.randomUUID) {
      return "sk-sector-" + window.crypto.randomUUID().replace(/-/g, "");
    }
    return "sk-sector-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }

  /* ----------------------------------------------------------
     settings page
     ---------------------------------------------------------- */

  function initSettingsPage() {
    var form = $("[data-settings-form]");
    if (!form) return;

    var saved = read(PROFILE_KEY, {});

    Object.keys(saved).forEach(function (name) {
      var field = form.elements[name];
      if (!field) return;
      if (field.type === "checkbox") field.checked = !!saved[name];
      else field.value = saved[name];
    });

    function updatePreview() {
      var get = function (name) {
        return form.elements[name] ? form.elements[name].value : "";
      };

      var name = $("[data-preview-name]", form);
      var email = $("[data-preview-email]", form);
      var call = $("[data-preview-call]", form);
      var role = $("[data-preview-role]", form);
      var zone = $("[data-preview-zone]", form);

      if (name) name.textContent = get("displayName") || "KAI VOSS";
      if (email) email.textContent = get("email") || "k.voss@sector-ui.example";
      if (call) call.textContent = "#" + (get("callsign") || "SECTOR-05");
      if (role) role.textContent = get("role") || "SUPERVISOR";
      if (zone) zone.textContent = (get("timezone") || "UTC").replace(/_/g, " ").toUpperCase();
    }

    form.addEventListener("input", updatePreview);
    form.addEventListener("change", updatePreview);
    updatePreview();

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (typeof form.reportValidity === "function" && !form.reportValidity()) return;

      var data = {};
      Array.prototype.forEach.call(form.elements, function (field) {
        if (!field.name) return;
        data[field.name] = field.type === "checkbox" ? field.checked : field.value;
      });

      write(PROFILE_KEY, data);
      toast("Settings saved", "Profile preferences stored locally in this browser.");
    });

    initTokens();
    initSettingsClear();
  }

  function initTokens() {
    var list = $("[data-token-list]");
    if (!list) return;

    function tokens() {
      var value = read(TOKEN_KEY, []);
      return Array.isArray(value) ? value : [];
    }

    function iconButton(name, action, id, label) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "icon-btn icon-btn--sm";
      button.setAttribute("data-token-" + action, id);
      button.setAttribute("aria-label", label);
      button.innerHTML = '<span class="ico" data-icon="' + name + '"></span>';
      return button;
    }

    function render() {
      var items = tokens();
      list.textContent = "";

      if (!items.length) {
        var empty = document.createElement("p");
        empty.className = "token-empty";
        empty.textContent = "No API tokens yet. Generate one for a demo integration.";
        list.appendChild(empty);
        return;
      }

      items.forEach(function (item) {
        var row = document.createElement("div");
        row.className = "token-row";

        var meta = document.createElement("span");
        meta.className = "token-row__meta";
        var name = document.createElement("strong");
        name.textContent = item.name;
        var created = document.createElement("small");
        created.textContent = "CREATED " + formatDate(item.created);
        meta.appendChild(name);
        meta.appendChild(created);

        var value = document.createElement("code");
        value.textContent = item.token.slice(0, 15) + "••••••••";

        row.appendChild(meta);
        row.appendChild(value);
        row.appendChild(iconButton("copy", "copy", item.id, "Copy " + item.name));
        row.appendChild(iconButton("trash", "revoke", item.id, "Revoke " + item.name));
        list.appendChild(row);
      });

      if (window.SectorIcons) window.SectorIcons.render(list);
    }

    var create = $("[data-token-create]");
    if (create) {
      create.addEventListener("click", function () {
        var input = $("#tokenName");
        var name = input && input.value.trim() ? input.value.trim() : "Default token";
        var items = tokens();

        items.unshift({
          id: "tok-" + Date.now().toString(36),
          name: name,
          token: randomToken(),
          created: new Date().toISOString()
        });

        write(TOKEN_KEY, items);
        if (input) input.value = "";
        render();
        toast("Token generated", name + " created. Copy it now; it is stored locally.", "accent");
      });
    }

    list.addEventListener("click", function (event) {
      var copy = event.target.closest("[data-token-copy]");
      var revoke = event.target.closest("[data-token-revoke]");

      if (copy) {
        var copyItem = tokens().filter(function (item) { return item.id === copy.getAttribute("data-token-copy"); })[0];
        if (!copyItem) return;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(copyItem.token).then(function () {
            toast("Token copied", "The demo token is on your clipboard.", "ok");
          }, function () {
            toast("Token", copyItem.token, "accent");
          });
        } else {
          toast("Token", copyItem.token, "accent");
        }
      }

      if (revoke) {
        var id = revoke.getAttribute("data-token-revoke");
        var remaining = tokens().filter(function (item) { return item.id !== id; });
        write(TOKEN_KEY, remaining);
        render();
        toast("Token revoked", "The token was removed from local storage.", "warn");
      }
    });

    render();
  }

  function initSettingsClear() {
    var button = $("[data-settings-clear]");
    if (!button) return;

    button.addEventListener("click", function () {
      try {
        localStorage.removeItem(PROFILE_KEY);
        localStorage.removeItem(TOKEN_KEY);
      } catch {
        /* storage unavailable */
      }
      toast("Local data cleared", "Profile and token data were removed.", "warn");
      window.setTimeout(function () { window.location.reload(); }, 450);
    });
  }

  /* ----------------------------------------------------------
     activity page
     ---------------------------------------------------------- */

  function severityClass(severity) {
    if (severity === "ok") return "chip--ok";
    if (severity === "warn") return "chip--warn";
    if (severity === "danger") return "chip--danger";
    return "chip--info";
  }

  function cell(tag, text, className) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    el.textContent = text;
    return el;
  }

  function csvCell(value) {
    var text = String(value == null ? "" : value);
    return /[",\n\r]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  }

  function downloadCsv(rows, filename) {
    var csv = "\uFEFF" + rows.map(function (row) {
      return row.map(csvCell).join(",");
    }).join("\r\n");

    var url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 0);
  }

  function initActivityPage() {
    var body = $("[data-activity-body]");
    if (!body) return;

    var items = (window.SectorData && window.SectorData.activity) || [];
    var search = $("[data-activity-search]");
    var type = $("[data-activity-type]");
    var operator = $("[data-activity-operator]");
    var count = $("[data-activity-count]");
    var empty = $("[data-activity-empty]");
    var timeline = $("[data-activity-timeline]");
    var filtered = items.slice();

    var operators = [];
    items.forEach(function (item) {
      if (operators.indexOf(item.operator) === -1) operators.push(item.operator);
    });
    operators.sort();

    if (operator) {
      operators.forEach(function (name) {
        var option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        operator.appendChild(option);
      });
    }

    function relative(value) {
      return Sector.i18n ? Sector.i18n.formatRelativeTime(value) : "";
    }

    function absolute(value) {
      return Sector.i18n ? Sector.i18n.formatDateTime(value) : value;
    }

    function matches(item) {
      var query = search ? search.value.trim().toLowerCase() : "";
      if (type && type.value !== "all" && item.type !== type.value) return false;
      if (operator && operator.value !== "all" && item.operator !== operator.value) return false;
      if (!query) return true;

      return [item.id, item.type, item.operator, item.text, item.ip, item.severity]
        .join(" ")
        .toLowerCase()
        .indexOf(query) !== -1;
    }

    function render() {
      filtered = items.filter(matches);
      body.textContent = "";

      filtered.forEach(function (item) {
        var tr = document.createElement("tr");
        var time = document.createElement("td");
        time.className = "cell-dim";
        time.textContent = relative(item.at);
        time.title = absolute(item.at);

        tr.appendChild(time);
        tr.appendChild(cell("td", item.id, "cell-id"));
        var typeCell = document.createElement("td");
        var chip = cell("span", item.type, "chip " + severityClass(item.severity));
        typeCell.appendChild(chip);
        tr.appendChild(typeCell);
        tr.appendChild(cell("td", item.operator, "cell-strong"));
        tr.appendChild(cell("td", item.text));
        tr.appendChild(cell("td", item.ip, "cell-dim mono"));
        body.appendChild(tr);
      });

      if (count) {
        count.textContent = Sector.i18n
          ? Sector.i18n.plural("activity.count", filtered.length)
          : filtered.length + " EVENT" + (filtered.length === 1 ? "" : "S");
      }
      if (empty) empty.hidden = filtered.length !== 0;

      if (timeline) {
        timeline.textContent = "";
        filtered.slice(0, 8).forEach(function (item) {
          var li = document.createElement("li");
          li.className = "timeline__item timeline__item--" + (item.severity || "info");

          var dot = document.createElement("span");
          dot.className = "timeline__dot";

          var content = document.createElement("div");
          content.appendChild(cell("strong", item.text));
          content.appendChild(cell("small", relative(item.at) + " · " + item.operator));

          li.appendChild(dot);
          li.appendChild(content);
          timeline.appendChild(li);
        });
      }

      var summary = {
        auth: filtered.filter(function (item) { return item.type === "AUTH"; }).length,
        record: filtered.filter(function (item) { return item.type === "RECORD"; }).length,
        danger: filtered.filter(function (item) { return item.severity === "danger"; }).length
      };

      var auth = $("[data-activity-auth]");
      var record = $("[data-activity-record]");
      var danger = $("[data-activity-danger]");
      if (auth) auth.textContent = String(summary.auth);
      if (record) record.textContent = String(summary.record);
      if (danger) danger.textContent = String(summary.danger);
    }

    if (search) search.addEventListener("input", render);
    if (type) type.addEventListener("change", render);
    if (operator) operator.addEventListener("change", render);

    var reset = $("[data-activity-reset]");
    if (reset) {
      reset.addEventListener("click", function () {
        if (search) search.value = "";
        if (type) type.value = "all";
        if (operator) operator.value = "all";
        render();
      });
    }

    var exportButton = $("[data-activity-export]");
    if (exportButton) {
      exportButton.addEventListener("click", function () {
        if (!filtered.length) {
          toast("Nothing to export", "There are no events matching the filters.", "warn");
          return;
        }

        var rows = [["Time", "ID", "Type", "Operator", "Event", "Source IP"]];
        filtered.forEach(function (item) {
          rows.push([new Date(item.at).toISOString(), item.id, item.type, item.operator, item.text, item.ip]);
        });

        downloadCsv(rows, "sector-activity-" + new Date().toISOString().slice(0, 10) + ".csv");
        toast("Export ready", filtered.length + " event(s) exported as CSV.", "ok");
      });
    }

    document.addEventListener("sector:data-loaded", render);
    render();
  }

  /* ----------------------------------------------------------
     notification center
     ---------------------------------------------------------- */

  function initNotificationsPage() {
    var groups = $("[data-notif-groups]");
    if (!groups) return;

    var summary = $("[data-notif-summary]");
    var empty = $("[data-notif-empty]");
    var filter = "all";

    function items() {
      return (window.SectorData && window.SectorData.notifications) || [];
    }

    function relative(value) {
      return Sector.i18n ? Sector.i18n.formatRelativeTime(value) : "";
    }

    function dayLabel(value) {
      var date = new Date(value);
      var now = new Date();
      if (date.toDateString() === now.toDateString()) return "TODAY";
      if (Sector.i18n) return Sector.i18n.formatDate(date, { day: "2-digit", month: "short", year: "numeric" });
      return date.toISOString().slice(0, 10);
    }

    function matches(item) {
      if (filter === "unread") return !item.read;
      if (filter === "read") return item.read;
      return true;
    }

    function actionButton(name, action, id, label) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "icon-btn icon-btn--sm";
      button.setAttribute("data-notif-" + action, id);
      button.setAttribute("aria-label", label);
      button.innerHTML = '<span class="ico" data-icon="' + name + '"></span>';
      return button;
    }

    function card(item) {
      var article = document.createElement("article");
      article.className = "notif-card" + (item.read ? " is-read" : " is-unread");
      article.setAttribute("data-notif-id", item.id);

      var icon = document.createElement("span");
      icon.className = "notif-card__icon" + (item.tone ? " notif-card__icon--" + item.tone : "");
      icon.innerHTML = '<span class="ico" data-icon="' + item.icon + '"></span>';

      var body = document.createElement("div");
      body.className = "notif-card__body";

      var head = document.createElement("div");
      head.className = "notif-card__head";
      var title = document.createElement("strong");
      title.textContent = item.title;
      var state = document.createElement("span");
      state.className = "chip " + (item.read ? "chip--muted" : "chip--accent");
      state.textContent = Sector.i18n
        ? Sector.i18n.t(item.read ? "notifications.readChip" : "notifications.unreadChip")
        : (item.read ? "READ" : "UNREAD");
      head.appendChild(title);
      head.appendChild(state);

      var text = document.createElement("p");
      text.textContent = item.text;

      var time = document.createElement("time");
      time.textContent = relative(item.at);

      body.appendChild(head);
      body.appendChild(text);
      body.appendChild(time);

      var actions = document.createElement("div");
      actions.className = "notif-card__actions";
      actions.appendChild(actionButton(
        item.read ? "mail" : "check",
        "toggle",
        item.id,
        item.read ? "Mark as unread" : "Mark as read"
      ));
      actions.appendChild(actionButton("trash", "delete", item.id, "Delete notification"));

      article.appendChild(icon);
      article.appendChild(body);
      article.appendChild(actions);
      return article;
    }

    function render() {
      var all = items().slice().sort(function (a, b) { return new Date(b.at) - new Date(a.at); });
      var visible = all.filter(matches);
      var unread = all.filter(function (item) { return !item.read; }).length;

      if (summary) {
        summary.textContent = Sector.i18n
          ? Sector.i18n.t("notifications.summary", { unread: unread, total: all.length })
          : unread + " UNREAD / " + all.length + " TOTAL";
      }
      groups.textContent = "";
      if (empty) empty.hidden = visible.length !== 0;

      var current = null;
      visible.forEach(function (item) {
        var label = dayLabel(item.at);
        if (label !== current) {
          current = label;
          var heading = document.createElement("h2");
          heading.className = "notif-group__title";
          heading.textContent = label;
          groups.appendChild(heading);
        }
        groups.appendChild(card(item));
      });

      if (window.SectorIcons) window.SectorIcons.render(groups);
    }

    $$("[data-notif-filter]").forEach(function (button) {
      button.addEventListener("click", function () {
        filter = button.getAttribute("data-notif-filter");
        $$("[data-notif-filter]").forEach(function (item) {
          item.classList.toggle("is-active", item === button);
        });
        render();
      });
    });

    var readAll = $("[data-notif-read-all]");
    if (readAll) {
      readAll.addEventListener("click", function () {
        var unread = items().filter(function (item) { return !item.read; }).length;
        if (!unread) {
          toast("All caught up", "There are no unread notifications.", "ok");
          return;
        }
        window.SectorData.markAllNotificationsRead();
        toast("Notifications cleared", "All notifications marked as read.", "ok");
      });
    }

    groups.addEventListener("click", function (event) {
      var toggle = event.target.closest("[data-notif-toggle]");
      var remove = event.target.closest("[data-notif-delete]");

      if (toggle) {
        var id = toggle.getAttribute("data-notif-toggle");
        var item = items().filter(function (entry) { return entry.id === id; })[0];
        if (!item) return;
        if (item.read) window.SectorData.markNotificationUnread(id);
        else window.SectorData.markNotificationRead(id);
      }

      if (remove) {
        var removeId = remove.getAttribute("data-notif-delete");
        window.SectorData.deleteNotification(removeId);
        toast("Notification deleted", "The notification was removed from this browser.", "warn");
      }
    });

    document.addEventListener("sector:notifications", render);
    document.addEventListener("sector:data-loaded", render);
    render();
  }

  /* ----------------------------------------------------------
     boot
     ---------------------------------------------------------- */

  function init() {
    initSettingsPage();
    initActivityPage();
    initNotificationsPage();
    if (window.SectorPages) window.SectorPages.ready = true;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
