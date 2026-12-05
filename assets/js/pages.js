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
     users and roles
     ---------------------------------------------------------- */

  var ROLE_LABELS = { admin: "ADMIN", supervisor: "SUPERVISOR", operator: "OPERATOR", viewer: "VIEWER" };
  var ROLE_CHIPS = { admin: "chip--accent", supervisor: "chip--info", operator: "chip--ok", viewer: "chip--muted" };

  function userInitials(name) {
    return String(name || "OP").split(/\s+/).map(function (part) { return part.charAt(0); }).join("").slice(0, 2).toUpperCase();
  }

  function userRelative(value) {
    return Sector.i18n ? Sector.i18n.formatRelativeTime(value) : "";
  }

  function initUsersPage() {
    var body = $("[data-users-body]");
    if (!body) return;

    var search = $("[data-user-search]");
    var roleFilter = $("[data-user-role-filter]");
    var statusFilter = $("[data-user-status-filter]");
    var count = $("[data-user-count]");
    var empty = $("[data-users-empty]");
    var modal = $("#inviteModal");
    var form = $("[data-invite-form]");
    var inviteOpen = $("[data-invite-open]");

    function users() {
      return (window.SectorData && window.SectorData.users) || [];
    }

    function filtered() {
      var query = search ? search.value.trim().toLowerCase() : "";
      var role = roleFilter ? roleFilter.value : "all";
      var status = statusFilter ? statusFilter.value : "all";

      return users().filter(function (user) {
        if (role !== "all" && user.role !== role) return false;
        if (status !== "all" && user.status !== status) return false;
        if (!query) return true;
        return [user.id, user.name, user.email, user.role, user.status].join(" ").toLowerCase().indexOf(query) !== -1;
      });
    }

    function render() {
      var list = filtered();
      body.textContent = "";

      list.forEach(function (user) {
        var tr = document.createElement("tr");
        tr.setAttribute("data-user-id", user.id);

        var operator = document.createElement("td");
        var rowUser = document.createElement("span");
        rowUser.className = "row-user";
        var avatar = document.createElement("span");
        avatar.className = "avatar avatar--sm";
        avatar.textContent = user.initials || userInitials(user.name);
        var meta = document.createElement("span");
        meta.className = "row-user__meta";
        var strong = document.createElement("strong");
        strong.textContent = user.name;
        var small = document.createElement("small");
        small.textContent = user.id;
        meta.appendChild(strong);
        meta.appendChild(small);
        rowUser.appendChild(avatar);
        rowUser.appendChild(meta);
        operator.appendChild(rowUser);

        var email = cell("td", user.email, "cell-dim");
        var role = document.createElement("td");
        var roleChip = cell("span", ROLE_LABELS[user.role] || user.role, "chip " + (ROLE_CHIPS[user.role] || "chip--muted"));
        role.appendChild(roleChip);
        var status = document.createElement("td");
        status.appendChild(cell("span", user.status.toUpperCase(), "chip " + (user.status === "active" ? "chip--ok" : "chip--danger")));
        var sessions = cell("td", String(user.sessions || 0), "cell-dim mono");
        var last = cell("td", userRelative(user.at), "cell-dim");
        var actions = document.createElement("td");
        var actionsWrap = document.createElement("div");
        actionsWrap.className = "cell-actions";
        var view = document.createElement("a");
        view.className = "icon-btn icon-btn--sm";
        view.href = "user.html?id=" + encodeURIComponent(user.id);
        view.setAttribute("aria-label", "Open " + user.name);
        view.innerHTML = '<span class="ico" data-icon="eye"></span>';
        actionsWrap.appendChild(view);
        if (user.status === "active") {
          var deactivate = document.createElement("button");
          deactivate.type = "button";
          deactivate.className = "icon-btn icon-btn--sm";
          deactivate.setAttribute("data-user-deactivate", user.id);
          deactivate.setAttribute("aria-label", "Deactivate " + user.name);
          deactivate.innerHTML = '<span class="ico" data-icon="lock"></span>';
          actionsWrap.appendChild(deactivate);
        }
        actions.appendChild(actionsWrap);

        tr.appendChild(operator);
        tr.appendChild(email);
        tr.appendChild(role);
        tr.appendChild(status);
        tr.appendChild(sessions);
        tr.appendChild(last);
        tr.appendChild(actions);
        body.appendChild(tr);
      });

      if (count) count.textContent = list.length + " USER" + (list.length === 1 ? "" : "S");
      if (empty) empty.hidden = list.length !== 0;
      if (window.SectorIcons) window.SectorIcons.render(body);
    }

    if (search) search.addEventListener("input", render);
    if (roleFilter) roleFilter.addEventListener("change", render);
    if (statusFilter) statusFilter.addEventListener("change", render);

    body.addEventListener("click", function (event) {
      var button = event.target.closest("[data-user-deactivate]");
      if (!button) return;
      var id = button.getAttribute("data-user-deactivate");
      if (!window.confirm("Deactivate this account?")) return;
      try {
        window.SectorData.deactivateUser(id);
        toast("Account deactivated", "The operator can no longer sign in.", "warn");
        render();
      } catch (error) {
        toast("Cannot deactivate", error.message, "danger");
      }
    });

    if (inviteOpen && modal) {
      inviteOpen.addEventListener("click", function () {
        if (window.Sector.ui) window.Sector.ui.openModal(modal, inviteOpen);
      });
    }

    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!form.reportValidity()) return;
        try {
          var user = window.SectorData.inviteUser({
            name: $("#inviteName").value,
            email: $("#inviteEmail").value,
            role: $("#inviteRole").value
          });
          form.reset();
          if (window.Sector.ui) window.Sector.ui.closeModal(modal, false);
          render();
          toast("Invitation sent", user.name + " was added to the team.", "ok");
        } catch (error) {
          toast("Invite failed", error.message, "danger");
        }
      });
    }

    var exportBtn = $("[data-users-export]");
    if (exportBtn) {
      exportBtn.addEventListener("click", function () {
        var rows = [["ID", "Name", "Email", "Role", "Status", "Sessions", "Last active"]];
        filtered().forEach(function (user) {
          rows.push([user.id, user.name, user.email, user.role, user.status, user.sessions || 0, new Date(user.at).toISOString()]);
        });
        downloadCsv(rows, "sector-users-" + new Date().toISOString().slice(0, 10) + ".csv");
        toast("Export ready", filtered().length + " user(s) exported as CSV.", "ok");
      });
    }

    document.addEventListener("sector:users", render);
    render();
  }

  function initUserPage() {
    var nameEl = $("[data-user-title]");
    if (!nameEl) return;

    var id = new URLSearchParams(window.location.search).get("id");
    var users = (window.SectorData && window.SectorData.users) || [];
    var user = users.filter(function (item) { return item.id === id; })[0];

    if (!user) {
      window.location.replace("users.html");
      return;
    }

    function render() {
      user = (window.SectorData.users || []).filter(function (item) { return item.id === id; })[0];
      if (!user) return;

      var heading = $("[data-user-name]");
      heading.textContent = user.name;
      heading.setAttribute("data-text", user.name);
      $("[data-user-title]").textContent = user.name;
      $("[data-user-email]").textContent = user.email;
      $("[data-user-initials]").textContent = user.initials || userInitials(user.name);
      $("[data-user-id]").textContent = user.id;
      $("[data-user-last]").textContent = userRelative(user.at);
      $("[data-user-sessions]").textContent = String(user.sessions || 0);

      var role = $("[data-user-role]");
      role.textContent = ROLE_LABELS[user.role] || user.role;
      role.className = "chip " + (ROLE_CHIPS[user.role] || "chip--muted");

      var status = $("[data-user-status]");
      status.textContent = user.status.toUpperCase();
      status.className = "chip " + (user.status === "active" ? "chip--ok" : "chip--danger");

      var radios = $$('input[name="userRole"]');
      radios.forEach(function (radio) { radio.checked = radio.value === user.role; });

      var sessionList = $("[data-user-sessions-list]");
      if (sessionList) {
        sessionList.textContent = "";
        var count = Number(user.sessions) || 0;
        if (!count) {
          sessionList.appendChild(cell("p", "No active sessions.", "token-empty"));
        } else {
          for (var i = 0; i < count; i += 1) {
            var row = document.createElement("div");
            row.className = "settings-session";
            row.appendChild(cell("span", user.name + " · SESSION " + (i + 1), "settings-session__meta"));
            row.appendChild(cell("span", "ACTIVE", "chip chip--ok"));
            sessionList.appendChild(row);
          }
        }
      }
      var sessionsLabel = $("[data-user-sessions-label]");
      if (sessionsLabel) sessionsLabel.textContent = (user.sessions || 0) + " ACTIVE";

      var timeline = $("[data-user-activity]");
      if (timeline) {
        timeline.textContent = "";
        var activity = ((window.SectorData && window.SectorData.activity) || []).filter(function (item) {
          return item.operator === user.name || item.operator === user.name.replace(/\s+/g, " ");
        }).slice(0, 5);
        if (!activity.length) activity = ((window.SectorData.activity) || []).slice(0, 4);

        activity.forEach(function (item) {
          var li = document.createElement("li");
          li.className = "timeline__item timeline__item--" + (item.severity || "info");
          li.appendChild(cell("span", "", "timeline__dot"));
          var content = document.createElement("div");
          content.appendChild(cell("strong", item.text));
          content.appendChild(cell("small", userRelative(item.at) + " · " + item.operator));
          li.appendChild(content);
          timeline.appendChild(li);
        });
      }

      $$("[data-user-deactivate]").forEach(function (button) {
        button.disabled = user.status !== "active";
      });
    }

    var save = $("[data-user-save-role]");
    if (save) {
      save.addEventListener("click", function () {
        var checked = $('input[name="userRole"]:checked');
        if (!checked) return;
        try {
          window.SectorData.updateUser(id, { role: checked.value });
          toast("Role updated", "Access role saved and written to the audit log.", "ok");
          render();
        } catch (error) {
          toast("Cannot change role", error.message, "danger");
        }
      });
    }

    $$("[data-user-deactivate]").forEach(function (button) {
      button.addEventListener("click", function () {
        if (!window.confirm("Deactivate this account?")) return;
        try {
          window.SectorData.deactivateUser(id);
          toast("Account deactivated", "The operator can no longer sign in.", "warn");
          render();
        } catch (error) {
          toast("Cannot deactivate", error.message, "danger");
        }
      });
    });

    document.addEventListener("sector:users", render);
    render();
  }

  /* ----------------------------------------------------------
     billing / invoices
     ---------------------------------------------------------- */

  var INVOICE_CHIPS = { draft: "chip--muted", pending: "chip--warn", paid: "chip--ok", overdue: "chip--danger" };

  function invoiceMoney(value) {
    return Sector.i18n ? Sector.i18n.formatMoney(value) : "$" + Number(value).toLocaleString("en-US");
  }

  function invoiceTotal(invoice) {
    return (invoice.items || []).reduce(function (sum, item) { return sum + Number(item.qty || 0) * Number(item.unit || 0); }, 0);
  }

  function initInvoicesPage() {
    var body = $("[data-invoices-body]");
    if (!body) return;

    var search = $("[data-invoice-search]");
    var status = $("[data-invoice-status-filter]");
    var count = $("[data-invoice-count]");
    var empty = $("[data-invoices-empty]");

    function invoices() {
      return (window.SectorData && window.SectorData.invoices) || [];
    }

    function filtered() {
      var query = search ? search.value.trim().toLowerCase() : "";
      var value = status ? status.value : "all";
      return invoices().filter(function (invoice) {
        if (value !== "all" && invoice.status !== value) return false;
        if (!query) return true;
        return [invoice.id, invoice.client, invoice.email, invoice.status].join(" ").toLowerCase().indexOf(query) !== -1;
      });
    }

    function summary() {
      var totals = { outstanding: 0, paid: 0, overdue: 0 };
      invoices().forEach(function (invoice) {
        var total = invoiceTotal(invoice);
        if (invoice.status === "paid") totals.paid += total;
        else if (invoice.status === "overdue") totals.overdue += total;
        else if (invoice.status === "pending") totals.outstanding += total;
      });
      var out = $("[data-billing-outstanding]");
      var paid = $("[data-billing-paid]");
      var overdue = $("[data-billing-overdue]");
      if (out) out.textContent = invoiceMoney(totals.outstanding);
      if (paid) paid.textContent = invoiceMoney(totals.paid);
      if (overdue) overdue.textContent = invoiceMoney(totals.overdue);
    }

    function render() {
      var list = filtered();
      body.textContent = "";

      list.forEach(function (invoice) {
        var tr = document.createElement("tr");
        tr.setAttribute("data-invoice-id", invoice.id);
        tr.appendChild(cell("td", invoice.id, "cell-id"));
        var client = document.createElement("td");
        client.appendChild(cell("strong", invoice.client, "cell-strong"));
        client.appendChild(cell("small", invoice.email, "cell-dim"));
        tr.appendChild(client);
        tr.appendChild(cell("td", userRelative(invoice.issuedAt), "cell-dim"));
        tr.appendChild(cell("td", userRelative(invoice.dueAt), "cell-dim"));
        tr.appendChild(cell("td", invoiceMoney(invoiceTotal(invoice)), "amount"));
        var chipCell = document.createElement("td");
        chipCell.appendChild(cell("span", invoice.status.toUpperCase(), "chip " + (INVOICE_CHIPS[invoice.status] || "chip--muted")));
        tr.appendChild(chipCell);
        var actions = document.createElement("td");
        var link = document.createElement("a");
        link.className = "icon-btn icon-btn--sm";
        link.href = "invoice.html?id=" + encodeURIComponent(invoice.id);
        link.setAttribute("aria-label", "Open " + invoice.id);
        link.innerHTML = '<span class="ico" data-icon="eye"></span>';
        actions.appendChild(link);
        tr.appendChild(actions);
        body.appendChild(tr);
      });

      if (count) count.textContent = list.length + " INVOICE" + (list.length === 1 ? "" : "S");
      if (empty) empty.hidden = list.length !== 0;
      if (window.SectorIcons) window.SectorIcons.render(body);
      summary();
    }

    if (search) search.addEventListener("input", render);
    if (status) status.addEventListener("change", render);

    var exportBtn = $("[data-invoices-export]");
    if (exportBtn) {
      exportBtn.addEventListener("click", function () {
        var rows = [["ID", "Client", "Email", "Issued", "Due", "Amount", "Status"]];
        filtered().forEach(function (invoice) {
          rows.push([invoice.id, invoice.client, invoice.email, new Date(invoice.issuedAt).toISOString(), new Date(invoice.dueAt).toISOString(), invoiceTotal(invoice), invoice.status]);
        });
        downloadCsv(rows, "sector-invoices-" + new Date().toISOString().slice(0, 10) + ".csv");
        toast("Export ready", filtered().length + " invoice(s) exported as CSV.", "ok");
      });
    }

    var create = $("[data-invoice-new]");
    if (create) {
      create.addEventListener("click", function () {
        var client = window.prompt("Client name");
        if (!client) return;
        var invoice = {
          id: "INV-" + String(Date.now()).slice(-4),
          client: client.toUpperCase(),
          email: "billing@" + client.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".example",
          status: "draft",
          issuedAt: new Date().toISOString(),
          dueAt: new Date(Date.now() + 7 * 86400000).toISOString(),
          currency: "USD",
          items: []
        };
        window.SectorData.addInvoice(invoice);
        window.location.href = "invoice.html?id=" + encodeURIComponent(invoice.id);
      });
    }

    document.addEventListener("sector:invoices", render);
    render();
  }

  function initInvoicePage() {
    var title = $("[data-invoice-title]");
    if (!title) return;

    var id = new URLSearchParams(window.location.search).get("id");
    var invoice = ((window.SectorData && window.SectorData.invoices) || []).filter(function (item) { return item.id === id; })[0];
    if (!invoice) {
      window.location.replace("invoices.html");
      return;
    }

    function render() {
      invoice = (window.SectorData.invoices || []).filter(function (item) { return item.id === id; })[0];
      if (!invoice) return;

      title.textContent = invoice.id;
      title.setAttribute("data-text", invoice.id);
      $("[data-invoice-id]").textContent = invoice.id;
      $("[data-invoice-issued]").textContent = "ISSUED " + userRelative(invoice.issuedAt);
      $("[data-invoice-client]").textContent = invoice.client;
      $("[data-invoice-email]").textContent = invoice.email;
      $("[data-invoice-due]").textContent = userRelative(invoice.dueAt);

      var chip = $("[data-invoice-status-chip]");
      chip.textContent = invoice.status.toUpperCase();
      chip.className = "chip " + (INVOICE_CHIPS[invoice.status] || "chip--muted");

      var total = invoiceTotal(invoice);
      $$("[data-invoice-total]").forEach(function (el) { el.textContent = invoiceMoney(total); });
      var subtotal = $("[data-invoice-subtotal]");
      if (subtotal) subtotal.textContent = invoiceMoney(total);

      var select = $("[data-invoice-status]");
      if (select) select.value = invoice.status;

      var lines = $("[data-invoice-lines]");
      if (lines) {
        lines.textContent = "";
        (invoice.items || []).forEach(function (item) {
          var tr = document.createElement("tr");
          tr.appendChild(cell("td", item.description));
          tr.appendChild(cell("td", String(item.qty), "cell-dim"));
          tr.appendChild(cell("td", invoiceMoney(item.unit), "cell-dim"));
          tr.appendChild(cell("td", invoiceMoney(item.qty * item.unit), "amount"));
          lines.appendChild(tr);
        });
      }
    }

    var save = $("[data-invoice-save-status]");
    if (save) {
      save.addEventListener("click", function () {
        var status = $("[data-invoice-status]").value;
        try {
          window.SectorData.updateInvoiceStatus(id, status);
          render();
          toast("Invoice updated", "Payment status is now " + status + ".", "ok");
        } catch (error) {
          toast("Update failed", error.message, "danger");
        }
      });
    }

    var print = $("[data-invoice-print]");
    if (print) print.addEventListener("click", function () { window.print(); });

    document.addEventListener("sector:invoices", render);
    render();
  }

  /* ----------------------------------------------------------
     calendar
     ---------------------------------------------------------- */

  function initCalendarPage() {
    var grid = $("[data-calendar-grid]");
    if (!grid) return;

    var title = $("[data-calendar-title]");
    var dayLabel = $("[data-calendar-day-label]");
    var dayCount = $("[data-calendar-day-count]");
    var dayList = $("[data-calendar-day-list]");
    var upcoming = $("[data-calendar-upcoming]");
    var modal = $("#eventModal");
    var form = $("[data-event-form]");
    var open = $("[data-event-open]");
    var today = new Date();
    var view = new Date(today.getFullYear(), today.getMonth(), 1);
    var selected = ymd(today);

    function ymd(date) {
      var value = date instanceof Date ? date : new Date(date);
      return value.getFullYear() + "-" + String(value.getMonth() + 1).padStart(2, "0") + "-" + String(value.getDate()).padStart(2, "0");
    }

    function parse(value) {
      var parts = String(value).split("-").map(Number);
      return new Date(parts[0], parts[1] - 1, parts[2], 12);
    }

    function events() {
      return ((window.SectorData && window.SectorData.calendarEvents) || []).slice().sort(function (a, b) {
        return (a.date + a.time).localeCompare(b.date + b.time);
      });
    }

    function eventsFor(date) {
      return events().filter(function (event) { return event.date === date; });
    }

    function render() {
      title.textContent = new Intl.DateTimeFormat(Sector.i18n ? Sector.i18n.locale : undefined, { month: "long", year: "numeric" }).format(view).toUpperCase();
      grid.textContent = "";

      var first = new Date(view.getFullYear(), view.getMonth(), 1);
      var offset = (first.getDay() + 6) % 7;
      var days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
      var prevDays = new Date(view.getFullYear(), view.getMonth(), 0).getDate();

      for (var i = offset - 1; i >= 0; i -= 1) {
        var prevDate = new Date(view.getFullYear(), view.getMonth() - 1, prevDays - i);
        grid.appendChild(dayCell(prevDate, true));
      }

      for (var d = 1; d <= days; d += 1) {
        grid.appendChild(dayCell(new Date(view.getFullYear(), view.getMonth(), d), false));
      }

      var cells = offset + days;
      for (var n = 1; cells % 7 !== 0; n += 1, cells += 1) {
        grid.appendChild(dayCell(new Date(view.getFullYear(), view.getMonth() + 1, n), true));
      }

      if (window.SectorIcons) window.SectorIcons.render(grid);
      renderDay();
      renderUpcoming();
    }

    function dayCell(date, outside) {
      var key = ymd(date);
      var button = document.createElement("button");
      button.type = "button";
      button.className = "calendar-day" + (outside ? " is-outside" : "") + (key === selected ? " is-selected" : "") + (key === ymd(today) ? " is-today" : "");
      button.setAttribute("data-calendar-day", key);
      var dayEvents = eventsFor(key);
      button.setAttribute("title", String(date.getDate()) + " · " + key + " · " + dayEvents.length + " events");
      var num = document.createElement("span");
      num.className = "calendar-day__num";
      num.textContent = String(date.getDate());
      button.appendChild(num);

      dayEvents.forEach(function (event) {
        var chip = document.createElement("span");
        chip.className = "calendar-event calendar-event--" + event.type;
        chip.textContent = event.time + " " + event.title;
        button.appendChild(chip);
      });
      return button;
    }

    function renderDay() {
      var list = eventsFor(selected);
      dayLabel.textContent = new Intl.DateTimeFormat(Sector.i18n ? Sector.i18n.locale : undefined, { weekday: "short", day: "2-digit", month: "short", year: "numeric" }).format(parse(selected)).toUpperCase();
      dayCount.textContent = list.length + " EVENT" + (list.length === 1 ? "" : "S");
      dayList.textContent = "";

      if (!list.length) {
        dayList.appendChild(cell("p", "No events on this day.", "token-empty"));
        return;
      }

      list.forEach(function (event) {
        var item = document.createElement("div");
        item.className = "calendar-day-list__item";
        var meta = document.createElement("div");
        meta.appendChild(cell("strong", event.title));
        meta.appendChild(cell("small", event.time + " · " + event.type.toUpperCase()));
        item.appendChild(meta);
        dayList.appendChild(item);
      });
    }

    function renderUpcoming() {
      upcoming.textContent = "";
      var start = ymd(today);
      events().filter(function (event) { return event.date >= start; }).slice(0, 5).forEach(function (event) {
        var li = document.createElement("li");
        li.className = "timeline__item timeline__item--" + (event.type === "audit" ? "info" : event.type === "meeting" ? "ok" : "warn");
        li.appendChild(cell("span", "", "timeline__dot"));
        var content = document.createElement("div");
        content.appendChild(cell("strong", event.title));
        content.appendChild(cell("small", event.date + " · " + event.time));
        li.appendChild(content);
        upcoming.appendChild(li);
      });
    }

    grid.addEventListener("click", function (event) {
      var cellButton = event.target.closest("[data-calendar-day]");
      if (!cellButton) return;
      selected = cellButton.getAttribute("data-calendar-day");
      render();
    });

    var prev = $("[data-calendar-prev]");
    var next = $("[data-calendar-next]");
    var now = $("[data-calendar-today]");
    if (prev) prev.addEventListener("click", function () { view.setMonth(view.getMonth() - 1); render(); });
    if (next) next.addEventListener("click", function () { view.setMonth(view.getMonth() + 1); render(); });
    if (now) {
      now.addEventListener("click", function () {
        view = new Date(today.getFullYear(), today.getMonth(), 1);
        selected = ymd(today);
        render();
      });
    }

    if (open && modal) {
      open.addEventListener("click", function () {
        var input = $("#eventDate");
        if (input) input.value = selected;
        if (window.Sector.ui) window.Sector.ui.openModal(modal, open);
      });
    }

    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!form.reportValidity()) return;
        var eventData = {
          id: "EVT-" + String(Date.now()).slice(-4),
          title: $("#eventName").value.trim(),
          date: $("#eventDate").value,
          time: $("#eventTime").value || "09:00",
          type: $("#eventType").value
        };
        window.SectorData.addCalendarEvent(eventData);
        form.reset();
        if (window.Sector.ui) window.Sector.ui.closeModal(modal, false);
        selected = eventData.date;
        view = new Date(parse(eventData.date).getFullYear(), parse(eventData.date).getMonth(), 1);
        render();
        toast("Event created", eventData.title + " scheduled for " + eventData.date + ".", "ok");
      });
    }

    var print = $("[data-calendar-print]");
    if (print) print.addEventListener("click", function () { window.print(); });

    document.addEventListener("sector:calendar", render);
    render();
  }

  /* ----------------------------------------------------------
     secure mail
     ---------------------------------------------------------- */

  function initMailPage() {
    var list = $("[data-mail-list]");
    if (!list) return;

    var folder = "inbox";
    var selected = null;
    var search = $("[data-mail-search]");
    var thread = $("[data-mail-thread]");
    var threadId = $("[data-mail-thread-id]");
    var empty = $("[data-mail-empty]");
    var count = $("[data-mail-count]");
    var composeModal = $("#composeModal");
    var composeForm = $("[data-compose-form]");

    function messages() {
      return (window.SectorData && window.SectorData.mail) || [];
    }

    function filtered() {
      var query = search ? search.value.trim().toLowerCase() : "";
      return messages().filter(function (item) {
        if (folder !== "all" && item.folder !== folder) return false;
        if (!query) return true;
        return [item.from, item.subject, item.preview, item.body].join(" ").toLowerCase().indexOf(query) !== -1;
      });
    }

    function renderFolders() {
      var all = messages();
      var inbox = all.filter(function (item) { return item.folder === "inbox" && item.unread; }).length;
      var sent = all.filter(function (item) { return item.folder === "sent"; }).length;
      var inboxEl = $("[data-mail-inbox-count]");
      var sentEl = $("[data-mail-sent-count]");
      if (inboxEl) inboxEl.textContent = String(inbox);
      if (sentEl) sentEl.textContent = String(sent);
      $$("[data-mail-folder]").forEach(function (button) {
        button.classList.toggle("is-active", button.getAttribute("data-mail-folder") === folder);
      });
    }

    function renderList() {
      var items = filtered();
      list.textContent = "";
      if (count) count.textContent = items.length + " MESSAGE" + (items.length === 1 ? "" : "S");
      if (empty) empty.hidden = items.length !== 0;

      items.forEach(function (item) {
        var button = document.createElement("button");
        button.type = "button";
        button.className = "mail-item" + (item.unread ? " is-unread" : "") + (item.id === selected ? " is-active" : "");
        button.setAttribute("data-mail-id", item.id);

        var head = document.createElement("strong");
        head.appendChild(document.createTextNode(item.from));
        var time = document.createElement("time");
        time.textContent = userRelative(item.at);
        head.appendChild(time);

        var subject = document.createElement("span");
        subject.textContent = item.subject;
        var preview = document.createElement("small");
        preview.textContent = item.preview;
        button.appendChild(head);
        button.appendChild(subject);
        button.appendChild(preview);
        list.appendChild(button);
      });
      renderFolders();
    }

    function renderThread() {
      if (!thread) return;
      thread.textContent = "";

      var item = messages().filter(function (entry) { return entry.id === selected; })[0];
      if (!item) {
        if (threadId) threadId.textContent = "—";
        thread.appendChild(cell("p", "Select a message to read it.", "token-empty"));
        return;
      }

      if (threadId) threadId.textContent = item.id;
      var meta = document.createElement("div");
      meta.className = "mail-thread-meta";
      meta.appendChild(cell("h3", item.subject));
      meta.appendChild(cell("p", item.from + " · " + userRelative(item.at)));
      thread.appendChild(meta);
      thread.appendChild(cell("div", item.body, "mail-thread-body"));

      var actions = document.createElement("div");
      actions.className = "mail-thread-actions";
      var star = document.createElement("button");
      star.type = "button";
      star.className = "btn btn--ghost btn--sm";
      star.setAttribute("data-mail-star", item.id);
      star.innerHTML = '<span class="ico" data-icon="' + "pin" + '"></span>' + (item.starred ? "Unstar" : "Star");
      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "btn btn--ghost btn--sm";
      remove.setAttribute("data-mail-delete", item.id);
      remove.innerHTML = '<span class="ico" data-icon="trash"></span>Delete';
      actions.appendChild(star);
      actions.appendChild(remove);
      thread.appendChild(actions);
      if (window.SectorIcons) window.SectorIcons.render(thread);
    }

    list.addEventListener("click", function (event) {
      var item = event.target.closest("[data-mail-id]");
      if (!item) return;
      selected = item.getAttribute("data-mail-id");
      var message = messages().filter(function (entry) { return entry.id === selected; })[0];
      if (message && message.unread) window.SectorData.updateMail(selected, { unread: false });
      renderList();
      renderThread();
    });

    $$("[data-mail-folder]").forEach(function (button) {
      button.addEventListener("click", function () {
        folder = button.getAttribute("data-mail-folder");
        renderList();
      });
    });

    if (search) search.addEventListener("input", renderList);

    thread.addEventListener("click", function (event) {
      var star = event.target.closest("[data-mail-star]");
      var remove = event.target.closest("[data-mail-delete]");
      if (star) {
        var id = star.getAttribute("data-mail-star");
        var item = messages().filter(function (entry) { return entry.id === id; })[0];
        if (item) window.SectorData.updateMail(id, { starred: !item.starred });
        renderThread();
      }
      if (remove) {
        window.SectorData.deleteMail(remove.getAttribute("data-mail-delete"));
        selected = null;
        renderList();
        renderThread();
        toast("Message deleted", "The message was removed from this browser.", "warn");
      }
    });

    var compose = $("[data-mail-compose]");
    if (compose && composeModal) {
      compose.addEventListener("click", function () {
        if (window.Sector.ui) window.Sector.ui.openModal(composeModal, compose);
      });
    }

    if (composeForm) {
      composeForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!composeForm.reportValidity()) return;
        window.SectorData.addMail({
          id: "MSG-" + String(Date.now()).slice(-4),
          folder: "sent",
          from: "K. VOSS",
          subject: $("#composeSubject").value.trim(),
          preview: $("#composeBody").value.trim().slice(0, 80),
          body: $("#composeBody").value.trim(),
          at: new Date().toISOString(),
          unread: false,
          starred: false
        });
        composeForm.reset();
        if (window.Sector.ui) window.Sector.ui.closeModal(composeModal, false);
        folder = "sent";
        renderList();
        toast("Message sent", "The message was added to Sent.", "ok");
      });
    }

    document.addEventListener("sector:mail", function () { renderList(); renderThread(); });
    renderList();
    renderThread();
  }

  /* ----------------------------------------------------------
     task board and files
     ---------------------------------------------------------- */

  var BOARD_STATUSES = [
    ["backlog", "Backlog"],
    ["progress", "In progress"],
    ["done", "Done"]
  ];

  function initBoardPage() {
    var board = $("[data-board]");
    if (!board) return;

    var modal = $("#taskModal");
    var form = $("[data-task-form]");
    var open = $("[data-task-open]");
    var dragged = null;

    function tasks() {
      return (window.SectorData && window.SectorData.tasks) || [];
    }

    function render() {
      board.textContent = "";
      BOARD_STATUSES.forEach(function (entry) {
        var key = entry[0];
        var column = document.createElement("section");
        column.className = "board-column";
        column.setAttribute("data-board-column", key);

        var head = document.createElement("div");
        head.className = "board-column__head";
        head.appendChild(cell("span", entry[1]));
        var count = tasks().filter(function (task) { return task.status === key; }).length;
        head.appendChild(cell("b", String(count)));
        column.appendChild(head);

        var body = document.createElement("div");
        body.className = "board-column__body";
        tasks().filter(function (task) { return task.status === key; }).forEach(function (task) {
          body.appendChild(taskCard(task));
        });
        column.appendChild(body);
        board.appendChild(column);
      });
      if (window.SectorIcons) window.SectorIcons.render(board);
    }

    function taskCard(task) {
      var card = document.createElement("article");
      card.className = "task-card";
      card.draggable = true;
      card.setAttribute("data-task-id", task.id);
      card.appendChild(cell("strong", task.title));
      card.appendChild(cell("small", task.id + " · " + task.assignee + " · " + task.due));

      var foot = document.createElement("div");
      foot.className = "task-card__foot";
      foot.appendChild(cell("span", task.priority.toUpperCase(), "task-priority task-priority--" + task.priority));
      var move = document.createElement("div");
      move.className = "task-move";
      var index = BOARD_STATUSES.map(function (item) { return item[0]; }).indexOf(task.status);
      if (index > 0) {
        var left = document.createElement("button");
        left.type = "button";
        left.className = "icon-btn icon-btn--sm";
        left.setAttribute("data-task-move", task.id);
        left.setAttribute("data-task-to", BOARD_STATUSES[index - 1][0]);
        left.setAttribute("aria-label", "Move " + task.title + " left");
        left.innerHTML = '<span class="ico" data-icon="chevron-left"></span>';
        move.appendChild(left);
      }
      if (index < BOARD_STATUSES.length - 1) {
        var right = document.createElement("button");
        right.type = "button";
        right.className = "icon-btn icon-btn--sm";
        right.setAttribute("data-task-move", task.id);
        right.setAttribute("data-task-to", BOARD_STATUSES[index + 1][0]);
        right.setAttribute("aria-label", "Move " + task.title + " right");
        right.innerHTML = '<span class="ico" data-icon="chevron-right"></span>';
        move.appendChild(right);
      }
      foot.appendChild(move);
      card.appendChild(foot);

      card.addEventListener("dragstart", function () { dragged = task.id; });
      card.addEventListener("dragend", function () { dragged = null; });
      return card;
    }

    board.addEventListener("click", function (event) {
      var button = event.target.closest("[data-task-move]");
      if (!button) return;
      window.SectorData.moveTask(button.getAttribute("data-task-move"), button.getAttribute("data-task-to"));
      render();
    });

    board.addEventListener("dragover", function (event) {
      var column = event.target.closest("[data-board-column]");
      if (!column) return;
      event.preventDefault();
      $$(".board-column").forEach(function (item) { item.classList.toggle("is-dragover", item === column); });
    });
    board.addEventListener("dragleave", function () {
      $$(".board-column").forEach(function (item) { item.classList.remove("is-dragover"); });
    });
    board.addEventListener("drop", function (event) {
      var column = event.target.closest("[data-board-column]");
      if (!column || !dragged) return;
      event.preventDefault();
      window.SectorData.moveTask(dragged, column.getAttribute("data-board-column"));
      dragged = null;
      render();
    });

    if (open && modal) {
      open.addEventListener("click", function () {
        if (window.Sector.ui) window.Sector.ui.openModal(modal, open);
      });
    }

    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!form.reportValidity()) return;
        window.SectorData.addTask({
          id: "TSK-" + String(Date.now()).slice(-4),
          title: $("#taskName").value.trim(),
          status: "backlog",
          priority: $("#taskPriority").value,
          assignee: $("#taskAssignee").value.trim() || "UNASSIGNED",
          due: new Date().toISOString().slice(0, 10)
        });
        form.reset();
        if (window.Sector.ui) window.Sector.ui.closeModal(modal, false);
        render();
        toast("Task created", "The task was added to the backlog.", "ok");
      });
    }

    document.addEventListener("sector:tasks", render);
    render();
  }

  function initFilesPage() {
    var grid = $("[data-file-grid]");
    if (!grid) return;

    var search = $("[data-file-search]");
    var empty = $("[data-file-empty]");
    var count = $("[data-file-count]");
    var upload = $("[data-file-upload]");

    function files() {
      return (window.SectorData && window.SectorData.files) || [];
    }

    function size(bytes) {
      if (bytes >= 1048576) return (bytes / 1048576).toFixed(1) + " MB";
      if (bytes >= 1024) return Math.round(bytes / 1024) + " KB";
      return bytes + " B";
    }

    function render() {
      var query = search ? search.value.trim().toLowerCase() : "";
      var list = files().filter(function (file) {
        return !query || [file.name, file.owner, file.type].join(" ").toLowerCase().indexOf(query) !== -1;
      });
      grid.textContent = "";
      if (count) count.textContent = list.length + " FILE" + (list.length === 1 ? "" : "S");
      if (empty) empty.hidden = list.length !== 0;

      list.forEach(function (file) {
        var card = document.createElement("article");
        card.className = "file-card";
        card.setAttribute("data-file-id", file.id);
        var icon = document.createElement("span");
        icon.className = "ico file-card__icon";
        icon.setAttribute("data-icon", file.type.indexOf("image") === 0 ? "file" : "database");
        card.appendChild(icon);
        card.appendChild(cell("strong", file.name));
        card.appendChild(cell("small", file.owner + " · " + size(file.size) + " · " + userRelative(file.at)));
        var actions = document.createElement("div");
        actions.className = "file-card__actions";
        var remove = document.createElement("button");
        remove.type = "button";
        remove.className = "icon-btn icon-btn--sm";
        remove.setAttribute("data-file-delete", file.id);
        remove.setAttribute("aria-label", "Delete " + file.name);
        remove.innerHTML = '<span class="ico" data-icon="trash"></span>';
        actions.appendChild(remove);
        card.appendChild(actions);
        grid.appendChild(card);
      });
      if (window.SectorIcons) window.SectorIcons.render(grid);
    }

    if (search) search.addEventListener("input", render);

    grid.addEventListener("click", function (event) {
      var button = event.target.closest("[data-file-delete]");
      if (!button) return;
      var id = button.getAttribute("data-file-delete");
      window.SectorData.deleteFile(id);
      render();
      toast("File deleted", "The file was removed from local storage.", "warn");
    });

    if (upload) {
      upload.addEventListener("change", function () {
        var file = upload.files && upload.files[0];
        if (!file) return;
        window.SectorData.addFile({
          id: "FILE-" + String(Date.now()).slice(-4),
          name: file.name,
          type: file.type || "application/octet-stream",
          size: file.size,
          owner: "K. VOSS",
          at: new Date().toISOString()
        });
        upload.value = "";
        render();
        toast("File uploaded", file.name + " was added (demo metadata only).", "ok");
      });
    }

    document.addEventListener("sector:files", render);
    render();
  }

  /* ----------------------------------------------------------
     boot
     ---------------------------------------------------------- */

  function initAuthDemoPage() {
    $$("[data-auth-demo]").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!form.reportValidity()) return;
        var button = form.querySelector('[type="submit"]');
        if (button) button.classList.add("btn--loading");
        toast("Request accepted", "Demo flow complete. Redirecting…", "ok");
        window.setTimeout(function () {
          window.location.assign(form.getAttribute("data-auth-redirect") || "login.html");
        }, 700);
      });
    });
  }

  function init() {
    initAuthDemoPage();
    initSettingsPage();
    initActivityPage();
    initNotificationsPage();
    initUsersPage();
    initUserPage();
    initInvoicesPage();
    initInvoicePage();
    initCalendarPage();
    initMailPage();
    initBoardPage();
    initFilesPage();
    if (window.SectorPages) window.SectorPages.ready = true;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
