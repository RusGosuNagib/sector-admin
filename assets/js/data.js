/* ============================================================
   Sector UI :: demo data + renderers
   Single source of truth for dashboard, registry and profile.
   ============================================================ */

(function () {
  "use strict";

  var Sector = window.Sector = window.Sector || {};
  var dom = Sector.dom;

  var operators = {
    "N. HAYASHI": { initials: "NH", code: "OP-1042" },
    "S. VOLKOV": { initials: "SV", code: "OP-0981" },
    "D. RIOS": { initials: "DR", code: "OP-0774" },
    "L. CHEN": { initials: "LC", code: "OP-0653" },
    "B. HALE": { initials: "BH", code: "OP-0522" },
    "E. NOVA": { initials: "EN", code: "OP-0490" },
    "K. VOSS": { initials: "KV", code: "OP-0001" },
    "A. WRAITH": { initials: "AW", code: "OP-0318" },
    "R. TALON": { initials: "RT", code: "OP-0210" },
    "M. KADE": { initials: "MK", code: "OP-0177" },
    "J. DALTON": { initials: "JD", code: "OP-0126" },
    "V. SABLE": { initials: "VS", code: "OP-0088" }
  };

  var transactions = [
    { id: "TRX-8432", operator: "N. HAYASHI", sector: "ORBITAL RELAY", amount: 32100, status: "complete", date: "2026-12-05T15:02" },
    { id: "TRX-8431", operator: "S. VOLKOV", sector: "RED ZONE", amount: 8450, status: "pending", date: "2026-12-05T14:47" },
    { id: "TRX-8430", operator: "D. RIOS", sector: "NEON DISTRICT", amount: 19980, status: "complete", date: "2026-12-05T14:21" },
    { id: "TRX-8429", operator: "L. CHEN", sector: "CORPORATE ZONE", amount: 5200, status: "flagged", date: "2026-12-05T13:58" },
    { id: "TRX-8428", operator: "B. HALE", sector: "SECTOR 07", amount: 41700, status: "complete", date: "2026-12-05T13:34" },
    { id: "TRX-8427", operator: "E. NOVA", sector: "INDUSTRIAL ZONE", amount: 12340, status: "failed", date: "2026-12-05T13:07" },
    { id: "TRX-8426", operator: "K. VOSS", sector: "NEON DISTRICT", amount: 27880, status: "complete", date: "2026-12-05T12:45" },
    { id: "TRX-8425", operator: "A. WRAITH", sector: "DOCKSIDE", amount: 3900, status: "pending", date: "2026-12-05T12:19" },
    { id: "TRX-8424", operator: "R. TALON", sector: "OUTLANDS", amount: 16450, status: "complete", date: "2026-12-05T11:52" },
    { id: "TRX-8423", operator: "M. KADE", sector: "SECTOR 04", amount: 22010, status: "complete", date: "2026-12-05T11:30" },
    { id: "TRX-8422", operator: "J. DALTON", sector: "CORPORATE ZONE", amount: 9875, status: "failed", date: "2026-12-05T10:58" },
    { id: "TRX-8421", operator: "V. SABLE", sector: "NEON DISTRICT", amount: 14820, status: "complete", date: "2026-12-05T10:32" }
  ];

  function minutesAgo(minutes) {
    return new Date(Date.now() - minutes * 60000).toISOString();
  }

  var incidents = [
    { icon: "zap", tone: "danger", title: "Power surge detected", text: "Reactor A spiked to 118% for 0.4s.", at: minutesAgo(2), sector: "SECTOR 04" },
    { icon: "wifi", tone: "warn", title: "Uplink degradation", text: "Packet loss at 4.2% on relay N-118.", at: minutesAgo(11), sector: "SECTOR 02" },
    { icon: "shield", tone: "info", title: "Firewall rule updated", text: "Rule set v9.14 pushed to all edge nodes.", at: minutesAgo(26), sector: "GLOBAL" },
    { icon: "check", tone: "ok", title: "Cold backup verified", text: "Checksum match across 12 storage vaults.", at: minutesAgo(60), sector: "ARCHIVE" }
  ];

  var sessions = [
    { icon: "monitor", tone: "accent", device: "CONTROL TERMINAL", meta: "NODE-01", location: "NEON DISTRICT", ip: "10.77.4.201", at: minutesAgo(0), status: "CURRENT", statusTone: "ok" },
    { icon: "box", tone: "accent", device: "FIELD RIG", meta: "OP-0001", location: "SECTOR 07", ip: "10.77.9.118", at: minutesAgo(120), status: "TRUSTED", statusTone: "ok" },
    { icon: "monitor", tone: "dim", device: "REMOTE LAPTOP", meta: "UNVERIFIED", location: "OUTLANDS", ip: "172.16.8.44", at: minutesAgo(4320), status: "STALE", statusTone: "warn" }
  ];

  function dayOffset(offset) {
    var date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + offset);
    return date.toISOString().slice(0, 10);
  }

  var tasks = [
    { id: "TSK-01", title: "Audit relay failover", status: "progress", priority: "high", assignee: "N. HAYASHI", due: dayOffset(2) },
    { id: "TSK-02", title: "Update firewall rules", status: "backlog", priority: "critical", assignee: "S. VOLKOV", due: dayOffset(1) },
    { id: "TSK-03", title: "Rotate cold storage", status: "done", priority: "normal", assignee: "K. VOSS", due: dayOffset(-1) },
    { id: "TSK-04", title: "Review access requests", status: "backlog", priority: "normal", assignee: "K. VOSS", due: dayOffset(3) },
    { id: "TSK-05", title: "Patch telemetry collector", status: "progress", priority: "high", assignee: "D. RIOS", due: dayOffset(4) }
  ];

  var files = [
    { id: "FILE-01", name: "relay-schema.pdf", type: "application/pdf", size: 248000, owner: "N. HAYASHI", at: minutesAgo(30) },
    { id: "FILE-02", name: "grid-map.png", type: "image/png", size: 1820000, owner: "K. VOSS", at: minutesAgo(120) },
    { id: "FILE-03", name: "audit-2026.csv", type: "text/csv", size: 48000, owner: "CORE", at: minutesAgo(300) }
  ];

  var mail = [
    { id: "MSG-01", folder: "inbox", from: "N. HAYASHI", subject: "Relay maintenance window", preview: "Sector 04 relay will be offline for 20 minutes.", body: "Sector 04 relay will be offline for 20 minutes at 03:00 UTC. Failover is configured; expect a short telemetry gap.", at: minutesAgo(12), unread: true, starred: false },
    { id: "MSG-02", folder: "inbox", from: "S. VOLKOV", subject: "Clearance request", preview: "Requesting level 4 access for the field rig.", body: "Requesting level 4 access for field rig OP-0001. Approval is needed before the next deployment.", at: minutesAgo(48), unread: true, starred: false },
    { id: "MSG-03", folder: "inbox", from: "CORE", subject: "Backup rotation complete", preview: "12 vaults verified without errors.", body: "Cold storage rotation finished. 12 vaults verified, checksums match, no anomalies.", at: minutesAgo(180), unread: false, starred: true },
    { id: "MSG-04", folder: "sent", from: "K. VOSS", subject: "Re: Relay maintenance", preview: "Approved. Notify the night shift.", body: "Approved. Notify the night shift and keep the mirror link warm.", at: minutesAgo(30), unread: false, starred: false }
  ];

  var calendarEvents = [
    { id: "EVT-01", title: "Relay maintenance", date: dayOffset(2), time: "03:00", type: "maintenance" },
    { id: "EVT-02", title: "Quarterly audit", date: dayOffset(5), time: "10:30", type: "audit" },
    { id: "EVT-03", title: "Operator sync", date: dayOffset(0), time: "14:00", type: "meeting" },
    { id: "EVT-04", title: "Backup rotation", date: dayOffset(-1), time: "23:00", type: "maintenance" }
  ];

  var invoices = [
    { id: "INV-2401", client: "ORBITAL RELAY", email: "billing@orbital-relay.example", status: "paid", issuedAt: minutesAgo(1440), dueAt: minutesAgo(-8640), currency: "USD", items: [
      { description: "Grid access — December", qty: 1, unit: 8400 },
      { description: "Priority relay bandwidth", qty: 3, unit: 950 }
    ] },
    { id: "INV-2402", client: "NEON DISTRICT", email: "accounts@neon-district.example", status: "pending", issuedAt: minutesAgo(2880), dueAt: minutesAgo(-4320), currency: "USD", items: [
      { description: "Telemetry archive", qty: 1, unit: 5200 },
      { description: "Operator provisioning", qty: 4, unit: 600 }
    ] },
    { id: "INV-2403", client: "DOCKSIDE FREIGHT", email: "finance@dockside.example", status: "overdue", issuedAt: minutesAgo(10080), dueAt: minutesAgo(1440), currency: "USD", items: [
      { description: "Cold storage vault", qty: 2, unit: 3100 }
    ] },
    { id: "INV-2404", client: "OUTLANDS CO-OP", email: "ops@outlands-coop.example", status: "draft", issuedAt: minutesAgo(120), dueAt: minutesAgo(-12960), currency: "USD", items: [
      { description: "Field rig licence", qty: 6, unit: 420 }
    ] }
  ];

  var users = [
    { id: "USR-0001", name: "K. VOSS", initials: "KV", email: "k.voss@sector-ui.example", role: "admin", status: "active", at: minutesAgo(1), sessions: 1 },
    { id: "USR-0002", name: "N. HAYASHI", initials: "NH", email: "n.hayashi@sector-ui.example", role: "supervisor", status: "active", at: minutesAgo(18), sessions: 2 },
    { id: "USR-0003", name: "S. VOLKOV", initials: "SV", email: "s.volkov@sector-ui.example", role: "operator", status: "active", at: minutesAgo(44), sessions: 1 },
    { id: "USR-0004", name: "D. RIOS", initials: "DR", email: "d.rios@sector-ui.example", role: "operator", status: "active", at: minutesAgo(90), sessions: 1 },
    { id: "USR-0005", name: "L. CHEN", initials: "LC", email: "l.chen@sector-ui.example", role: "viewer", status: "active", at: minutesAgo(180), sessions: 0 },
    { id: "USR-0006", name: "B. HALE", initials: "BH", email: "b.hale@sector-ui.example", role: "supervisor", status: "active", at: minutesAgo(320), sessions: 1 },
    { id: "USR-0007", name: "E. NOVA", initials: "EN", email: "e.nova@sector-ui.example", role: "operator", status: "inactive", at: minutesAgo(2880), sessions: 0 },
    { id: "USR-0008", name: "A. WRAITH", initials: "AW", email: "a.wraith@sector-ui.example", role: "viewer", status: "active", at: minutesAgo(4320), sessions: 0 }
  ];

  var activity = [
    { id: "ACT-1042", at: minutesAgo(1), type: "AUTH", operator: "K. VOSS", text: "Signed in from control terminal", severity: "ok", ip: "10.77.4.201" },
    { id: "ACT-1041", at: minutesAgo(6), type: "RECORD", operator: "N. HAYASHI", text: "Updated transaction TRX-8432", severity: "info", ip: "10.77.8.114" },
    { id: "ACT-1040", at: minutesAgo(14), type: "ACCESS", operator: "S. VOLKOV", text: "Requested level 4 clearance", severity: "warn", ip: "10.77.9.118" },
    { id: "ACT-1039", at: minutesAgo(22), type: "SYSTEM", operator: "CORE", text: "Failover engaged for relay N-118", severity: "danger", ip: "127.0.0.1" },
    { id: "ACT-1038", at: minutesAgo(31), type: "EXPORT", operator: "D. RIOS", text: "Exported registry CSV (12 rows)", severity: "info", ip: "10.77.4.77" },
    { id: "ACT-1037", at: minutesAgo(43), type: "RECORD", operator: "L. CHEN", text: "Flagged transaction TRX-8429", severity: "warn", ip: "10.77.6.31" },
    { id: "ACT-1036", at: minutesAgo(55), type: "AUTH", operator: "B. HALE", text: "Session refreshed", severity: "ok", ip: "10.77.8.202" },
    { id: "ACT-1035", at: minutesAgo(68), type: "SYSTEM", operator: "CORE", text: "Cold backup checksum verified", severity: "ok", ip: "127.0.0.1" },
    { id: "ACT-1034", at: minutesAgo(84), type: "ACCESS", operator: "E. NOVA", text: "Clearance downgraded to level 2", severity: "danger", ip: "10.77.3.19" },
    { id: "ACT-1033", at: minutesAgo(96), type: "RECORD", operator: "K. VOSS", text: "Created operator profile OP-1140", severity: "info", ip: "10.77.4.201" },
    { id: "ACT-1032", at: minutesAgo(120), type: "EXPORT", operator: "R. TALON", text: "Downloaded telemetry report", severity: "info", ip: "10.77.2.58" },
    { id: "ACT-1031", at: minutesAgo(144), type: "AUTH", operator: "M. KADE", text: "Failed authentication attempt", severity: "danger", ip: "172.16.8.44" },
    { id: "ACT-1030", at: minutesAgo(180), type: "SYSTEM", operator: "CORE", text: "Rule set v9.14 deployed to edge nodes", severity: "ok", ip: "127.0.0.1" },
    { id: "ACT-1029", at: minutesAgo(240), type: "ACCESS", operator: "A. WRAITH", text: "API token created for CI pipeline", severity: "warn", ip: "10.77.5.90" },
    { id: "ACT-1028", at: minutesAgo(300), type: "RECORD", operator: "V. SABLE", text: "Purged 3 registry records", severity: "warn", ip: "10.77.7.12" }
  ];

  var notifications = [
    { id: "NTF-01", icon: "alert-triangle", tone: "warn", title: "Relay offline", text: "Sector 04 uplink lost. Failover engaged.", at: minutesAgo(2), read: false },
    { id: "NTF-02", icon: "shield", tone: "", title: "Access request", text: "Operator N-77 requests level 4 clearance.", at: minutesAgo(18), read: false },
    { id: "NTF-03", icon: "database", tone: "ok", title: "Backup complete", text: "Cold storage sync finished without errors.", at: minutesAgo(60), read: false },
    { id: "NTF-04", icon: "shield", tone: "ok", title: "Clearance approved", text: "Operator R. TALON moved to level 4.", at: minutesAgo(180), read: true },
    { id: "NTF-05", icon: "zap", tone: "danger", title: "Power surge logged", text: "Reactor A spiked to 118% for 0.4s.", at: minutesAgo(1440), read: true },
    { id: "NTF-06", icon: "wifi", tone: "warn", title: "Relay maintenance", text: "Sector 02 uplink window scheduled for 03:00.", at: minutesAgo(2880), read: true },
    { id: "NTF-07", icon: "database", tone: "ok", title: "Archive rotation", text: "Cold storage tier rotated 12 vaults.", at: minutesAgo(4320), read: true },
    { id: "NTF-08", icon: "shield", tone: "", title: "Policy update", text: "Password policy v4.2 is now in effect.", at: minutesAgo(10080), read: true }
  ];

  var USERS_KEY = "sector.users";
  var INVOICES_KEY = "sector.invoices";

  var TASK_KEY = "sector.tasks";
  var FILE_KEY = "sector.files";

  function loadStore(key, fallback) {
    try {
      var stored = JSON.parse(localStorage.getItem(key) || "null");
      return Array.isArray(stored) && stored.length ? stored : fallback;
    } catch { return fallback; }
  }

  function saveTasks() {
    try { localStorage.setItem(TASK_KEY, JSON.stringify(tasks)); } catch { /* ignore */ }
    window.SectorData.tasks = tasks;
    document.dispatchEvent(new CustomEvent("sector:tasks"));
  }

  function moveTask(id, status) {
    var task = tasks.filter(function (item) { return item.id === id; })[0];
    if (!task || ["backlog", "progress", "done"].indexOf(status) === -1) return null;
    task.status = status;
    saveTasks();
    return task;
  }

  function addTask(task) {
    tasks.push(task);
    saveTasks();
    return task;
  }

  function saveFiles() {
    try { localStorage.setItem(FILE_KEY, JSON.stringify(files)); } catch { /* ignore */ }
    window.SectorData.files = files;
    document.dispatchEvent(new CustomEvent("sector:files"));
  }

  function addFile(file) {
    files.unshift(file);
    saveFiles();
    return file;
  }

  function deleteFile(id) {
    var index = -1;
    files.forEach(function (file, idx) { if (file.id === id) index = idx; });
    if (index === -1) return false;
    files.splice(index, 1);
    saveFiles();
    return true;
  }

  var MAIL_KEY = "sector.mail";

  function persistMail() {
    try { localStorage.setItem(MAIL_KEY, JSON.stringify(mail)); } catch { /* ignore */ }
  }

  function loadMailState() {
    try {
      var stored = JSON.parse(localStorage.getItem(MAIL_KEY) || "null");
      if (Array.isArray(stored) && stored.length) mail = stored;
    } catch { /* ignore */ }
  }

  function updateMail(id, patch) {
    var item = mail.filter(function (entry) { return entry.id === id; })[0];
    if (!item) return null;
    Object.keys(patch).forEach(function (key) { item[key] = patch[key]; });
    persistMail();
    window.SectorData.mail = mail;
    document.dispatchEvent(new CustomEvent("sector:mail"));
    return item;
  }

  function deleteMail(id) {
    var index = -1;
    mail.forEach(function (entry, idx) { if (entry.id === id) index = idx; });
    if (index === -1) return false;
    mail.splice(index, 1);
    persistMail();
    window.SectorData.mail = mail;
    document.dispatchEvent(new CustomEvent("sector:mail"));
    return true;
  }

  function addMail(item) {
    mail.unshift(item);
    persistMail();
    window.SectorData.mail = mail;
    document.dispatchEvent(new CustomEvent("sector:mail"));
    return item;
  }

  var CALENDAR_KEY = "sector.calendar";

  function persistCalendar() {
    try { localStorage.setItem(CALENDAR_KEY, JSON.stringify(calendarEvents)); } catch { /* ignore */ }
  }

  function loadCalendarState() {
    try {
      var stored = JSON.parse(localStorage.getItem(CALENDAR_KEY) || "null");
      if (Array.isArray(stored) && stored.length) calendarEvents = stored;
    } catch { /* ignore */ }
  }

  function addCalendarEvent(event) {
    calendarEvents.push(event);
    persistCalendar();
    window.SectorData.calendarEvents = calendarEvents;
    document.dispatchEvent(new CustomEvent("sector:calendar"));
    return event;
  }

  function persistInvoices() {
    try { localStorage.setItem(INVOICES_KEY, JSON.stringify(invoices)); } catch { /* ignore */ }
  }

  function loadInvoicesState() {
    try {
      var stored = JSON.parse(localStorage.getItem(INVOICES_KEY) || "null");
      if (Array.isArray(stored) && stored.length) invoices = stored;
    } catch { /* ignore */ }
  }

  function addInvoice(invoice) {
    invoices.unshift(invoice);
    persistInvoices();
    window.SectorData.invoices = invoices;
    document.dispatchEvent(new CustomEvent("sector:invoices"));
    return invoice;
  }

  function invoiceTotal(invoice) {
    return (invoice.items || []).reduce(function (sum, item) { return sum + Number(item.qty || 0) * Number(item.unit || 0); }, 0);
  }

  function updateInvoiceStatus(id, status) {
    var invoice = invoices.filter(function (item) { return item.id === id; })[0];
    if (!invoice) return null;
    if (["draft", "pending", "paid", "overdue"].indexOf(status) === -1) return null;
    invoice.status = status;
    persistInvoices();
    window.SectorData.invoices = invoices;
    document.dispatchEvent(new CustomEvent("sector:invoices"));
    return invoice;
  }

  function persistUsers() {
    try { localStorage.setItem(USERS_KEY, JSON.stringify(users)); } catch { /* ignore */ }
  }

  function loadUsersState() {
    try {
      var stored = JSON.parse(localStorage.getItem(USERS_KEY) || "null");
      if (Array.isArray(stored) && stored.length) users = stored;
    } catch { /* ignore */ }
  }

  var NOTIFICATION_TOTAL = 128;
  var READ_KEY = "sector.notifications.read";
  var DELETED_KEY = "sector.notifications.deleted";

  var charts = {
    "throughput-24h": {
      type: "line",
      unit: "TB/S",
      labels: ["00", "01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20", "21", "22", "23"],
      series: [
        { name: "INBOUND", color: "accent", fill: true, data: [42, 38, 35, 31, 30, 34, 48, 62, 71, 68, 74, 82, 88, 91, 86, 79, 84, 92, 96, 88, 81, 73, 61, 52] },
        { name: "OUTBOUND", color: "muted", fill: false, dash: true, data: [28, 25, 24, 22, 21, 26, 34, 44, 51, 49, 58, 63, 67, 72, 68, 60, 66, 71, 75, 69, 62, 55, 47, 39] }
      ]
    },
    "throughput-7d": {
      type: "line",
      unit: "TB/S",
      labels: ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"],
      series: [
        { name: "INBOUND", color: "accent", fill: true, data: [62, 68, 74, 71, 84, 92, 88] },
        { name: "OUTBOUND", color: "muted", fill: false, dash: true, data: [41, 47, 52, 49, 63, 71, 66] }
      ]
    },
    "throughput-30d": {
      type: "line",
      unit: "TB/S",
      labels: ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "30"],
      series: [
        { name: "INBOUND", color: "accent", fill: true, data: [48, 52, 44, 58, 61, 57, 66, 72, 68, 74, 71, 78, 82, 79, 85, 88, 84, 91, 87, 93, 89, 86, 92, 96, 91, 94, 88, 92, 97, 94] },
        { name: "OUTBOUND", color: "muted", fill: false, dash: true, data: [31, 36, 30, 39, 42, 38, 45, 49, 46, 51, 48, 54, 57, 55, 59, 62, 58, 64, 61, 66, 63, 60, 65, 69, 64, 67, 62, 66, 70, 68] }
      ]
    },
    "revenue-line": {
      type: "line",
      unit: "K USD",
      labels: ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"],
      series: [
        { name: "REVENUE", color: "accent", fill: true, data: [42, 48, 45, 61, 58, 72, 68, 81, 76, 92, 88, 104] }
      ]
    },
    "load-bar": {
      type: "bar",
      unit: "%",
      labels: ["ALPHA", "BETA", "GAMMA", "DELTA", "EPSILON", "ZETA", "THETA"],
      series: [
        { name: "LOAD", color: "accent", data: [78, 64, 91, 52, 47, 83, 69] }
      ]
    },
    "traffic-bar": {
      type: "bar",
      unit: "GB/S",
      labels: ["00", "04", "08", "12", "16", "20"],
      series: [
        { name: "PRIMARY", color: "accent", data: [48, 62, 88, 76, 92, 58] },
        { name: "MIRROR", color: "muted", data: [32, 44, 61, 54, 68, 40] }
      ]
    },
    "mix": {
      type: "donut",
      unit: "%",
      labels: ["DATAFEED", "TELEMETRY", "SECURE CHANNEL", "IDLE"],
      values: [46, 26, 18, 10],
      colors: ["accent", "#c6f55a", "#59d6ff", "#ff4438"]
    },
    "mix-small": {
      type: "donut",
      unit: "%",
      labels: ["PRIMARY", "SECONDARY", "RESERVE", "IDLE"],
      values: [34, 28, 22, 16],
      colors: ["accent", "#c6f55a", "#59d6ff", "#55565e"]
    },
    "heat": {
      type: "heat",
      unit: "%",
      rows: ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"],
      cols: ["00", "02", "04", "06", "08", "10", "12", "14", "16", "18", "20", "22"]
    }
  };

  var STATUS = {
    complete: { label: "COMPLETE", cls: "chip--ok" },
    pending: { label: "PENDING", cls: "chip--warn" },
    failed: { label: "FAILED", cls: "chip--danger" },
    flagged: { label: "FLAGGED", cls: "chip--danger" }
  };

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function money(value) {
    return dom.formatMoney(value);
  }

  function operator(name) {
    return operators[name] || {
      initials: name.split(/\s+/).map(function (part) { return part.charAt(0); }).join("").slice(0, 2),
      code: "OP-UNKNOWN"
    };
  }

  function fullRow(tx) {
    var op = operator(tx.operator);
    var status = STATUS[tx.status] || STATUS.pending;

    return (
      '<tr data-id="' + esc(tx.id) + '" data-operator="' + esc(tx.operator) +
      '" data-sector="' + esc(tx.sector) + '" data-amount="' + tx.amount +
      '" data-status="' + esc(tx.status) + '" data-date="' + esc(tx.date) + '">' +
        '<td class="cell-check"><label class="check"><input type="checkbox" class="row-check" aria-label="Select ' + esc(tx.id) + '"><span class="check__box"></span></label></td>' +
        '<td class="cell-id">' + esc(tx.id) + "</td>" +
        '<td><span class="row-user"><span class="avatar avatar--sm">' + esc(op.initials) + '</span><span class="row-user__meta"><strong>' + esc(tx.operator) + "</strong><small>" + esc(op.code) + "</small></span></span></td>" +
        '<td class="cell-dim">' + esc(tx.sector) + "</td>" +
        '<td class="amount">' + money(tx.amount) + "</td>" +
        '<td><span class="chip ' + status.cls + '">' + status.label + "</span></td>" +
        '<td class="cell-dim">' + esc(dom.formatDateTime(tx.date)) + "</td>" +
        '<td><div class="cell-actions">' +
          '<button type="button" class="icon-btn icon-btn--sm" data-tip="Inspect" aria-label="Inspect"><span class="ico" data-icon="eye"></span></button>' +
          '<button type="button" class="icon-btn icon-btn--sm" data-tip="Edit" aria-label="Edit"><span class="ico" data-icon="edit"></span></button>' +
        "</div></td>" +
      "</tr>"
    );
  }

  function recentRow(tx) {
    var status = STATUS[tx.status] || STATUS.pending;
    return (
      "<tr>" +
        '<td class="cell-id">' + esc(tx.id) + "</td>" +
        '<td class="cell-strong">' + esc(tx.operator) + "</td>" +
        '<td class="cell-dim">' + esc(tx.sector) + "</td>" +
        '<td class="amount">' + money(tx.amount) + "</td>" +
        '<td><span class="chip ' + status.cls + '">' + status.label + "</span></td>" +
        '<td class="cell-dim">' + esc(dom.formatShortTime(tx.date)) + "</td>" +
      "</tr>"
    );
  }

  function incidentRow(item) {
    return (
      '<li class="feed__item">' +
        '<span class="feed__icon feed__icon--' + esc(item.tone) + '"><span class="ico" data-icon="' + esc(item.icon) + '"></span></span>' +
        '<div class="feed__body"><strong>' + esc(item.title) + "</strong><p>" + esc(item.text) + "</p><time>" + esc(dom.formatRelativeTime(item.at)) + " · " + esc(item.sector) + "</time></div>" +
      "</li>"
    );
  }

  function sessionRow(item) {
    return (
      "<tr>" +
        '<td><span class="row-user"><span class="ico ' + esc(item.tone) + '" data-icon="' + esc(item.icon) + '"></span><span class="row-user__meta"><strong>' + esc(item.device) + "</strong><small>" + esc(item.meta) + "</small></span></span></td>" +
        '<td class="cell-dim">' + esc(item.location) + "</td>" +
        '<td class="cell-dim">' + esc(item.ip) + "</td>" +
        '<td class="cell-dim">' + esc(dom.formatRelativeTime(item.at)) + "</td>" +
        '<td><span class="chip chip--' + esc(item.statusTone) + '">' + esc(item.status) + "</span></td>" +
      "</tr>"
    );
  }

  function fill(selector, markup) {
    var node = document.querySelector(selector);
    if (node) node.innerHTML = markup;
  }

  /**
   * Render every data-backed block on the current page.
   * @returns {void}
   */
  function renderAll() {
    fill("[data-transactions-body]", transactions.map(fullRow).join(""));
    fill("[data-recent-transmissions]", transactions.slice(0, 5).map(recentRow).join(""));
    fill("[data-incident-feed]", incidents.map(incidentRow).join(""));
    fill("[data-sessions-body]", sessions.map(sessionRow).join(""));

    if (window.SectorIcons) window.SectorIcons.render();
    if (window.Sector.i18n) window.Sector.i18n.apply(document);

    document.dispatchEvent(new CustomEvent("sector:notifications"));
    document.dispatchEvent(new CustomEvent("sector:data-rendered"));
  }

  /**
   * Count unread notifications.
   * @returns {number}
   */
  function unreadNotifications() {
    return notifications.filter(function (item) { return !item.read; }).length;
  }

  function persistReadState() {
    try {
      localStorage.setItem(READ_KEY, JSON.stringify(
        notifications.filter(function (item) { return item.read; }).map(function (item) { return item.id; })
      ));
    } catch {
      /* storage unavailable */
    }
  }

  function loadReadState() {
    try {
      var ids = JSON.parse(localStorage.getItem(READ_KEY) || "[]");
      if (!Array.isArray(ids)) return;
      notifications.forEach(function (item) {
        if (ids.indexOf(item.id) !== -1) item.read = true;
      });
    } catch {
      /* storage unavailable */
    }
  }

  /**
   * Mark every notification as read.
   * @returns {number} unread count after the update (always 0)
   */
  function markAllNotificationsRead() {
    notifications.forEach(function (item) { item.read = true; });
    persistReadState();
    window.SectorData.notifications = notifications;
    document.dispatchEvent(new CustomEvent("sector:notifications"));
    return 0;
  }

  /**
   * Mark one notification as read.
   * @param {string} id
   * @returns {boolean} whether the notification exists
   */
  function markNotificationUnread(id) {
    var found = false;

    notifications.forEach(function (item) {
      if (item.id !== id) return;
      item.read = false;
      found = true;
    });

    if (!found) return false;

    persistReadState();
    window.SectorData.notifications = notifications;
    document.dispatchEvent(new CustomEvent("sector:notifications"));
    return true;
  }

  function loadDeletedState() {
    try {
      var ids = JSON.parse(localStorage.getItem(DELETED_KEY) || "[]");
      if (!Array.isArray(ids)) return;
      notifications = notifications.filter(function (item) { return ids.indexOf(item.id) === -1; });
    } catch {
      /* storage unavailable */
    }
  }

  function activeAdmins() {
    return users.filter(function (user) { return user.role === "admin" && user.status === "active"; });
  }

  function updateUser(id, patch) {
    var user = users.filter(function (item) { return item.id === id; })[0];
    if (!user) return null;

    var nextRole = patch.role || user.role;
    var nextStatus = patch.status || user.status;
    if (user.role === "admin" && (nextRole !== "admin" || nextStatus !== "active") && activeAdmins().length <= 1) {
      throw new Error("The last active administrator cannot be demoted or deactivated.");
    }

    Object.keys(patch).forEach(function (key) { user[key] = patch[key]; });
    persistUsers();
    window.SectorData.users = users;
    document.dispatchEvent(new CustomEvent("sector:users"));
    return user;
  }

  function inviteUser(input) {
    var name = String(input.name || "").trim();
    var email = String(input.email || "").trim();
    var role = ["admin", "supervisor", "operator", "viewer"].indexOf(input.role) !== -1 ? input.role : "viewer";
    if (!name || !email) throw new Error("Name and email are required.");
    if (users.some(function (user) { return user.email.toLowerCase() === email.toLowerCase(); })) {
      throw new Error("A user with this email already exists.");
    }

    var initials = name.split(/\s+/).map(function (part) { return part.charAt(0); }).join("").slice(0, 2).toUpperCase();
    var user = {
      id: "USR-" + String(Date.now()).slice(-4),
      name: name.toUpperCase(),
      initials: initials || "OP",
      email: email,
      role: role,
      status: "active",
      at: new Date().toISOString(),
      sessions: 0
    };
    users.unshift(user);
    persistUsers();
    window.SectorData.users = users;
    document.dispatchEvent(new CustomEvent("sector:users"));
    return user;
  }

  function deactivateUser(id) {
    return updateUser(id, { status: "inactive" });
  }

  function deleteNotification(id) {
    var index = -1;

    notifications.forEach(function (item, idx) {
      if (item.id === id) index = idx;
    });

    if (index === -1) return false;

    notifications.splice(index, 1);
    try {
      var ids = JSON.parse(localStorage.getItem(DELETED_KEY) || "[]");
      if (!Array.isArray(ids)) ids = [];
      if (ids.indexOf(id) === -1) ids.push(id);
      localStorage.setItem(DELETED_KEY, JSON.stringify(ids));
    } catch {
      /* storage unavailable */
    }

    window.SectorData.notifications = notifications;
    document.dispatchEvent(new CustomEvent("sector:notifications"));
    return true;
  }

  function markNotificationRead(id) {
    var found = false;

    notifications.forEach(function (item) {
      if (item.id !== id) return;
      item.read = true;
      found = true;
    });

    if (!found) return false;

    persistReadState();
    window.SectorData.notifications = notifications;
    document.dispatchEvent(new CustomEvent("sector:notifications"));
    return true;
  }

  /**
   * Remove transactions by id and re-render.
   * @param {string[]} ids
   * @returns {Array<{index: number, item: object}>}
   */
  function removeTransactions(ids) {
    var removed = [];

    for (var i = transactions.length - 1; i >= 0; i -= 1) {
      if (ids.indexOf(transactions[i].id) !== -1) {
        removed.unshift({ index: i, item: transactions[i] });
        transactions.splice(i, 1);
      }
    }

    api.transactions = transactions;
    renderAll();
    return removed;
  }

  /**
   * Restore transactions previously removed by removeTransactions.
   * @param {Array<{index: number, item: object}>} removed
   * @returns {void}
   */
  function restoreTransactions(removed) {
    removed.slice().sort(function (a, b) { return a.index - b.index; }).forEach(function (entry) {
      transactions.splice(entry.index, 0, entry.item);
    });

    api.transactions = transactions;
    renderAll();
  }

  var dataState = {
    status: "idle",
    source: null,
    error: null,
    meta: null
  };

  function normalizeOperators(value) {
    if (!value) return operators;
    if (!Array.isArray(value)) return value;

    var map = {};
    value.forEach(function (item) {
      var name = item.name || item.operator || item.code;
      if (name) map[name] = item;
    });
    return map;
  }

  /**
   * Apply a dashboard payload (plain or `{ data, meta }` envelope) to the data layer.
   * @param {object} payload
   * @returns {object}
   */
  function applyPayload(payload) {
    var data = payload && Object.prototype.hasOwnProperty.call(payload, "data") ? payload.data : payload;
    if (!data || typeof data !== "object") return window.SectorData;

    if (Array.isArray(data.transactions)) transactions = data.transactions;
    if (Array.isArray(data.incidents)) incidents = data.incidents;
    if (Array.isArray(data.sessions)) sessions = data.sessions;
    if (data.operators) operators = normalizeOperators(data.operators);
    if (Array.isArray(data.activity)) activity = data.activity;
    if (data.charts) charts = data.charts;

    if (Array.isArray(data.notifications)) {
      notifications = data.notifications.map(function (item, index) {
        if (!item.id) item.id = "NTF-" + String(index + 1).padStart(2, "0");
        if (typeof item.read !== "boolean") item.read = false;
        return item;
      });
      loadReadState();
    }

    api.transactions = transactions;
    api.operators = operators;
    api.incidents = incidents;
    api.sessions = sessions;
    api.activity = activity;
    api.notifications = notifications;
    api.charts = charts;
    window.SectorData = api;

    renderAll();
    return api;
  }

  function errorStatus(error) {
    return error && typeof error.status === "number" ? error.status : 0;
  }

  function failData(error, source) {
    dataState.status = "error";
    dataState.error = error;
    dataState.source = source || dataState.source;

    document.dispatchEvent(new CustomEvent("sector:data-error", {
      detail: { error: error, source: dataState.source, status: errorStatus(error) }
    }));

    if (errorStatus(error) === 403) {
      document.dispatchEvent(new CustomEvent("sector:data-forbidden", {
        detail: { error: error, source: dataState.source }
      }));
    }

    throw error;
  }

  /**
   * Load a data payload from an API endpoint and re-render the page.
   * Called without a source it resolves with the bundled demo data.
   * @param {string|object|Promise} [source] URL, payload or promise
   * @param {object} [options]
   * @returns {Promise<object>}
   */
  function load(source, options) {
    options = options || {};

    if (!source) return Promise.resolve(window.SectorData);

    dataState.status = "loading";
    dataState.source = typeof source === "string" ? source : "inline";
    document.dispatchEvent(new CustomEvent("sector:data-loading", {
      detail: { source: dataState.source }
    }));

    var request;

    if (typeof source === "string") {
      if (window.Sector.api) {
        request = window.Sector.api.request(source, {
          method: "GET",
          query: options.query,
          timeout: options.timeout,
          signal: options.signal
        });
      } else {
        request = fetch(source, { cache: "no-store" }).then(function (response) {
          if (!response.ok) throw new Error("Data request failed with " + response.status);
          return response.json();
        });
      }
    } else {
      request = Promise.resolve(source);
    }

    return request.then(function (response) {
      var payload = response && Object.prototype.hasOwnProperty.call(response, "data") && response.meta !== undefined
        ? response.data
        : response;

      applyPayload(payload);
      dataState.status = "ready";
      dataState.error = null;
      dataState.meta = response && response.meta ? response.meta : null;

      document.dispatchEvent(new CustomEvent("sector:data-loaded", {
        detail: {
          meta: dataState.meta,
          requestId: response && response.requestId ? response.requestId : null,
          source: dataState.source
        }
      }));

      return window.SectorData;
    }).catch(function (error) {
      return failData(error, dataState.source);
    });
  }

  /**
   * Connect the demo data layer to a REST API exposing resource endpoints.
   * Expected endpoints: /transactions, /operators, /activity, /notifications, /charts.
   * @param {string} [baseUrl]
   * @param {object} [options]
   * @returns {Promise<object>}
   */
  function connect(baseUrl, options) {
    options = options || {};

    if (!window.Sector.api) {
      return Promise.reject(new Error("Sector.api is not loaded"));
    }

    window.Sector.api.configure({
      baseUrl: baseUrl || options.baseUrl || "",
      token: options.token,
      timeout: options.timeout,
      retries: options.retries,
      onUnauthorized: options.onUnauthorized
    });

    var query = options.query || { page: 1, pageSize: 100 };
    dataState.status = "loading";
    dataState.source = "connect";
    document.dispatchEvent(new CustomEvent("sector:data-loading", {
      detail: { source: "connect" }
    }));

    var apiClient = window.Sector.api;

    return Promise.all([
      apiClient.get("transactions", query),
      apiClient.get("operators", options.operatorsQuery || {}),
      apiClient.get("activity", query),
      apiClient.get("notifications", query),
      apiClient.get("charts")
    ]).then(function (results) {
      var payload = {
        transactions: results[0].data,
        operators: results[1].data,
        activity: results[2].data,
        notifications: results[3].data,
        charts: results[4].data
      };

      applyPayload(payload);
      dataState.status = "ready";
      dataState.error = null;
      dataState.meta = {
        transactions: results[0].meta,
        activity: results[2].meta,
        notifications: results[3].meta
      };

      document.dispatchEvent(new CustomEvent("sector:data-loaded", {
        detail: {
          meta: dataState.meta,
          requestId: results[0].requestId,
          source: "connect"
        }
      }));

      return window.SectorData;
    }).catch(function (error) {
      return failData(error, "connect");
    });
  }

  loadReadState();
  loadDeletedState();
  loadUsersState();
  loadInvoicesState();
  loadCalendarState();
  loadMailState();
  tasks = loadStore(TASK_KEY, tasks);
  files = loadStore(FILE_KEY, files);

  var api = {
    operators: operators,
    transactions: transactions,
    incidents: incidents,
    sessions: sessions,
    users: users,
    invoices: invoices,
    calendarEvents: calendarEvents,
    tasks: loadStore(TASK_KEY, tasks),
    files: loadStore(FILE_KEY, files),
    mail: mail,
    activity: activity,
    notifications: notifications,
    charts: charts,
    renderAll: renderAll,
    load: load,
    connect: connect,
    rowHTML: fullRow,
    applyPayload: applyPayload,
    state: function () {
      return {
        status: dataState.status,
        source: dataState.source,
        error: dataState.error,
        meta: dataState.meta
      };
    },
    removeTransactions: removeTransactions,
    restoreTransactions: restoreTransactions,
    unreadNotifications: unreadNotifications,
    notificationTotal: NOTIFICATION_TOTAL,
    markAllNotificationsRead: markAllNotificationsRead,
    markNotificationRead: markNotificationRead,
    markNotificationUnread: markNotificationUnread,
    deleteNotification: deleteNotification,
    updateUser: updateUser,
    inviteUser: inviteUser,
    deactivateUser: deactivateUser,
    invoiceTotal: invoiceTotal,
    updateInvoiceStatus: updateInvoiceStatus,
    addInvoice: addInvoice,
    addCalendarEvent: addCalendarEvent,
    updateMail: updateMail,
    addMail: addMail,
    deleteMail: deleteMail,
    moveTask: moveTask,
    addTask: addTask,
    addFile: addFile,
    deleteFile: deleteFile
  };

  Sector.data = api;
  window.SectorData = api;
})();
