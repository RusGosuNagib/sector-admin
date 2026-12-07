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
  var timezone = config.timezone || undefined;

  var messages = {
    en: {
      "search.placeholder": "SEARCH PAGES, ACTIONS…",
      "search.group.pages": "Pages",
      "search.group.actions": "Actions",
      "search.group.operators": "Operators",
      "search.group.transactions": "Transactions",
      "search.group.recentPages": "Recent pages",
      "search.group.recent": "Recent searches",
      "search.group.pinned": "Pinned searches",
      "search.pinnedMeta": "Saved search",
      "search.recentMeta": "Recent search",
      "search.pin": "Pin",
      "search.pinMeta": "Save this search",
      "search.error": "Search service unavailable. Showing local results.",
      "search.offline": "Offline. Showing local results.",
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
      "nav.billing": "Billing",
      "nav.calendar": "Calendar",
      "nav.mail": "Mail",
      "nav.board": "Board",
      "nav.files": "Files",
      "nav.users": "Users",
      "nav.forms": "Forms",
      "nav.components": "Components",
      "nav.components2": "Components 2",
      "nav.components3": "Components 3",
      "nav.visual": "Visual Kit",
      "nav.profile": "Profile",
      "nav.settings": "Settings",
      "nav.notifications": "Notifications",
      "nav.login": "Login",
      "nav.404": "Error 404",
      "nav.500": "Error 500",
      "nav.pages": "Page index",
      "settings.eyebrow": "INTERFACE",
      "settings.title": "Appearance",
      "settings.accent": "ACCENT SIGNAL",
      "settings.density": "DENSITY",
      "settings.comfortable": "COMFORTABLE",
      "settings.compact": "COMPACT",
      "settings.language": "LANGUAGE",
      "settings.theme": "THEME",
      "settings.filters": "DISPLAY FILTERS",
      "settings.scan": "Scanline overlay",
      "settings.grid": "Background grid",
      "settings.motion": "Interface motion",
      "settings.note": "Appearance is stored locally in your browser. Charts and accents update instantly.",
      "common.search": "SEARCH",
      "common.reset": "Reset",
      "common.exportCsv": "Export CSV",
      "common.refresh": "Refresh",
      "common.revoke": "Revoke",
      "common.save": "Save",
      "common.cancel": "Cancel",
      "common.delete": "Delete",
      "common.all": "ALL",
      "common.enabled": "enabled",
      "common.disabled": "disabled",
      "settings.pageSub": "Profile, credentials, API tokens and interface preferences. Everything on this page is stored locally in your browser.",
      "settings.localOnly": "LOCAL ONLY",
      "settings.profile": "Profile identity",
      "settings.security": "Security",
      "settings.tokens": "API tokens",
      "settings.notifications": "Notifications",
      "settings.appearance": "Appearance",
      "nav.callsign": "CALLSIGN",
      "settings.displayName": "DISPLAY NAME",
      "settings.emailLabel": "CONTACT EMAIL",
      "settings.roleLabel": "ACCESS ROLE",
      "activity.count.one": "{count} EVENT",
      "activity.count.other": "{count} EVENTS",
      "settings.callsignHint": "4–16 characters, A–Z, 0–9 and hyphen.",
      "settings.emailHint": "Demo addresses must stay on a .example domain.",
      "settings.currentPass": "CURRENT PASSPHRASE",
      "settings.newPass": "NEW PASSPHRASE",
      "settings.tokenLabel": "TOKEN LABEL",
      "settings.generateToken": "Generate token",
      "settings.tokenHint": "Demo tokens are stored in localStorage and are not valid credentials for any service.",
      "settings.twoFactor": "Two-factor authentication",
      "settings.twoFactorHint": "Hardware token + biometrics for privileged actions.",
      "settings.sessionAlerts": "Session alerts",
      "settings.sessionAlertsHint": "Notify on new device or location changes.",
      "settings.notifyIncidents": "Critical incidents",
      "settings.notifyIncidentsHint": "Relay failures, power surges and security alerts.",
      "settings.notifyEmail": "Email digest",
      "settings.notifyEmailHint": "Daily summary to the contact address above.",
      "settings.notifyAccess": "Access requests",
      "settings.notifyAccessHint": "Clearance changes and new operator provisioning.",
      "settings.notifyDigest": "Weekly telemetry report",
      "settings.notifyDigestHint": "Aggregated throughput and incident digest.",
      "settings.customAccent": "Custom accent",
      "settings.livePreview": "Live preview",
      "settings.local": "LOCAL",
      "settings.storage": "Storage notice",
      "settings.storageBody": "This page is a demo. Profile fields, tokens and notification switches are saved only in this browser. Do not enter real secrets.",
      "settings.reset": "Reset",
      "settings.resetAppearance": "Reset appearance",
      "settings.resetHint": "Restore accent, density, motion, scanlines and grid to their defaults.",
      "settings.save": "Save settings",
      "settings.clear": "Clear local data",
      "settings.footerNote": "SETTINGS ARE STORED LOCALLY · NOTHING IS TRANSMITTED",
      "settings.previewCallsign": "CALLSIGN",
      "settings.previewRole": "ROLE",
      "settings.previewTimezone": "TIMEZONE",
      "settings.densityHint": "Comfortable or compact spacing across the interface.",
      "activity.pageSub": "Every privileged action recorded by the control core. Filter by type, operator or free text.",
      "activity.filters": "Activity filters",
      "activity.search": "SEARCH",
      "activity.searchPlaceholder": "Event, operator, IP…",
      "activity.type": "TYPE",
      "activity.operator": "OPERATOR",
      "activity.audit": "Audit trail",
      "activity.liveTimeline": "Live timeline",
      "activity.realtime": "REALTIME",
      "activity.summary": "Summary",
      "activity.authEvents": "AUTH EVENTS",
      "activity.recordChanges": "RECORD CHANGES",
      "activity.failures": "FAILURES / ALERTS",
      "activity.emptyTitle": "No events found",
      "activity.emptyBody": "Adjust the filters and try again.",
      "activity.time": "Time",
      "activity.id": "ID",
      "activity.typeCol": "Type",
      "activity.operatorCol": "Operator",
      "activity.event": "Event",
      "activity.sourceIp": "Source IP",
      "activity.allTypes": "ALL TYPES",
      "activity.allOperators": "ALL OPERATORS",
      "notifications.pageSub": "System alerts, access requests and telemetry notices. Unread state is shared with the topbar badge.",
      "notifications.preferences": "Preferences",
      "notifications.all": "ALL",
      "notifications.unread": "UNREAD",
      "notifications.read": "READ",
      "notifications.emptyTitle": "No notifications",
      "notifications.emptyBody": "Nothing matches the current filter.",
      "notifications.summary": "{unread} UNREAD / {total} TOTAL",
      "notifications.unreadChip": "UNREAD",
      "notifications.readChip": "READ",
      "notifications.summaryOne": "{unread} UNREAD / {total} TOTAL",
      "form.saveOperator": "Save operator",
      "form.validationFailed": "Check the highlighted fields and retry.",
      "form.recordStored": "Operator profile saved to the registry.",
      "form.discard": "Discard",
      "toast.notificationsCleared": "All notifications marked as read.",
      "toast.accessDenied": "Your role cannot load this dataset."

    },
    ru: {
      "search.placeholder": "ПОИСК СТРАНИЦ И ДЕЙСТВИЙ…",
      "search.group.pages": "Страницы",
      "search.group.actions": "Действия",
      "search.group.operators": "Операторы",
      "search.group.transactions": "Транзакции",
      "search.group.recentPages": "Недавние страницы",
      "search.group.recent": "Недавние запросы",
      "search.group.pinned": "Закреплённые запросы",
      "search.pinnedMeta": "Сохранённый запрос",
      "search.recentMeta": "Недавний запрос",
      "search.pin": "Закрепить",
      "search.pinMeta": "Сохранить этот запрос",
      "search.error": "Сервис поиска недоступен. Показаны локальные результаты.",
      "search.offline": "Офлайн. Показаны локальные результаты.",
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
      "nav.billing": "Биллинг",
      "nav.calendar": "Календарь",
      "nav.mail": "Почта",
      "nav.board": "Доска",
      "nav.files": "Файлы",
      "nav.users": "Пользователи",
      "nav.forms": "Формы",
      "nav.components": "Компоненты",
      "nav.components2": "Компоненты 2",
      "nav.components3": "Компоненты 3",
      "nav.visual": "Visual Kit",
      "nav.profile": "Профиль",
      "nav.settings": "Настройки",
      "nav.notifications": "Уведомления",
      "nav.login": "Вход",
      "nav.404": "Ошибка 404",
      "nav.500": "Ошибка 500",
      "nav.pages": "Индекс страниц",
      "settings.eyebrow": "ИНТЕРФЕЙС",
      "settings.title": "Внешний вид",
      "settings.accent": "АКЦЕНТНЫЙ СИГНАЛ",
      "settings.density": "ПЛОТНОСТЬ",
      "settings.comfortable": "КОМФОРТНО",
      "settings.compact": "КОМПАКТНО",
      "settings.language": "ЯЗЫК",
      "settings.theme": "ТЕМА",
      "settings.filters": "ФИЛЬТРЫ ДИСПЛЕЯ",
      "settings.scan": "Сканлайны",
      "settings.grid": "Фоновая сетка",
      "settings.motion": "Анимация интерфейса",
      "settings.note": "Настройки хранятся локально в браузере. Графики и акценты обновляются сразу.",
      "common.search": "ПОИСК",
      "common.reset": "Сброс",
      "common.exportCsv": "Экспорт CSV",
      "common.refresh": "Обновить",
      "common.revoke": "Отозвать",
      "common.save": "Сохранить",
      "common.cancel": "Отмена",
      "common.delete": "Удалить",
      "common.all": "ВСЕ",
      "common.enabled": "включены",
      "common.disabled": "выключены",
      "settings.pageSub": "Профиль, учётные данные, API-токены и настройки интерфейса. Всё на этой странице хранится локально в браузере.",
      "settings.localOnly": "ТОЛЬКО ЛОКАЛЬНО",
      "settings.profile": "Профиль",
      "settings.security": "Безопасность",
      "settings.tokens": "API-токены",
      "settings.notifications": "Уведомления",
      "settings.appearance": "Внешний вид",
      "nav.callsign": "ПОЗЫВНОЙ",
      "settings.displayName": "ОТОБРАЖАЕМОЕ ИМЯ",
      "settings.emailLabel": "КОНТАКТНЫЙ EMAIL",
      "settings.roleLabel": "РОЛЬ ДОСТУПА",
      "activity.count.one": "{count} СОБЫТИЕ",
      "activity.count.few": "{count} СОБЫТИЯ",
      "activity.count.many": "{count} СОБЫТИЙ",
      "activity.count.other": "{count} СОБЫТИЙ",
      "settings.callsignHint": "4–16 символов: A–Z, 0–9 и дефис.",
      "settings.emailHint": "Демо-адреса должны быть на домене .example.",
      "settings.currentPass": "ТЕКУЩАЯ ПАРОЛЬНАЯ ФРАЗА",
      "settings.newPass": "НОВАЯ ПАРОЛЬНАЯ ФРАЗА",
      "settings.tokenLabel": "НАЗВАНИЕ ТОКЕНА",
      "settings.generateToken": "Создать токен",
      "settings.tokenHint": "Демо-токены хранятся в localStorage и не являются реальными учётными данными.",
      "settings.twoFactor": "Двухфакторная аутентификация",
      "settings.twoFactorHint": "Аппаратный токен и биометрия для привилегированных действий.",
      "settings.sessionAlerts": "Оповещения о сессиях",
      "settings.sessionAlertsHint": "Уведомлять о новых устройствах и смене локации.",
      "settings.notifyIncidents": "Критические инциденты",
      "settings.notifyIncidentsHint": "Отказы реле, скачки питания и алерты безопасности.",
      "settings.notifyEmail": "Email-дайджест",
      "settings.notifyEmailHint": "Ежедневная сводка на контактный адрес.",
      "settings.notifyAccess": "Запросы доступа",
      "settings.notifyAccessHint": "Изменения допусков и provision новых операторов.",
      "settings.notifyDigest": "Недельный отчёт телеметрии",
      "settings.notifyDigestHint": "Агрегированный throughput и сводка инцидентов.",
      "settings.customAccent": "Свой акцент",
      "settings.livePreview": "Живой просмотр",
      "settings.local": "ЛОКАЛЬНО",
      "settings.storage": "Хранение данных",
      "settings.storageBody": "Это демо. Поля профиля, токены и переключатели уведомлений сохраняются только в этом браузере. Не вводите реальные секреты.",
      "settings.reset": "Сброс",
      "settings.resetAppearance": "Сбросить оформление",
      "settings.resetHint": "Вернуть акцент, плотность, анимацию, сканлайны и сетку к значениям по умолчанию.",
      "settings.save": "Сохранить настройки",
      "settings.clear": "Очистить локальные данные",
      "settings.footerNote": "НАСТРОЙКИ ХРАНЯТСЯ ЛОКАЛЬНО · НИЧЕГО НЕ ОТПРАВЛЯЕТСЯ",
      "settings.previewCallsign": "ПОЗЫВНОЙ",
      "settings.previewRole": "РОЛЬ",
      "settings.previewTimezone": "ЧАСОВОЙ ПОЯС",
      "settings.densityHint": "Комфортные или компактные отступы во всём интерфейсе.",
      "activity.pageSub": "Все привилегированные действия, записанные ядром. Фильтруйте по типу, оператору или тексту.",
      "activity.filters": "Фильтры активности",
      "activity.search": "ПОИСК",
      "activity.searchPlaceholder": "Событие, оператор, IP…",
      "activity.type": "ТИП",
      "activity.operator": "ОПЕРАТОР",
      "activity.audit": "Журнал аудита",
      "activity.liveTimeline": "Живой таймлайн",
      "activity.realtime": "REALTIME",
      "activity.summary": "Сводка",
      "activity.authEvents": "СОБЫТИЯ ВХОДА",
      "activity.recordChanges": "ИЗМЕНЕНИЯ ЗАПИСЕЙ",
      "activity.failures": "ОШИБКИ / АЛЕРТЫ",
      "activity.emptyTitle": "Событий не найдено",
      "activity.emptyBody": "Измените фильтры и попробуйте снова.",
      "activity.time": "Время",
      "activity.id": "ID",
      "activity.typeCol": "Тип",
      "activity.operatorCol": "Оператор",
      "activity.event": "Событие",
      "activity.sourceIp": "IP-источник",
      "activity.allTypes": "ВСЕ ТИПЫ",
      "activity.allOperators": "ВСЕ ОПЕРАТОРЫ",
      "notifications.pageSub": "Системные алерты, запросы доступа и уведомления телеметрии. Непрочитанные синхронизированы с badge в topbar.",
      "notifications.preferences": "Настройки",
      "notifications.all": "ВСЕ",
      "notifications.unread": "НЕПРОЧИТАННЫЕ",
      "notifications.read": "ПРОЧИТАННЫЕ",
      "notifications.emptyTitle": "Уведомлений нет",
      "notifications.emptyBody": "По текущему фильтру ничего не найдено.",
      "notifications.summary": "{unread} НЕПРОЧИТАННЫХ / {total} ВСЕГО",
      "notifications.unreadChip": "НЕ ПРОЧИТАНО",
      "notifications.readChip": "ПРОЧИТАНО",
      "notifications.summaryOne": "{unread} НЕПРОЧИТАННЫХ / {total} ВСЕГО",
      "form.saveOperator": "Сохранить оператора",
      "form.validationFailed": "Проверьте подсвеченные поля и повторите.",
      "form.recordStored": "Профиль оператора сохранён в реестре.",
      "form.discard": "Сбросить",
      "toast.notificationsCleared": "Все уведомления отмечены как прочитанные.",
      "toast.accessDenied": "Ваша роль не может загрузить этот набор данных.",
      "__phrases": {
      "Live telemetry from sectors 01–07. All primary systems are nominal.": "Живая телеметрия секторов 01–07. Все основные системы в норме.",
      "GROSS REVENUE": "ВАЛОВАЯ ВЫРУЧКА",
      "ACTIVE NODES": "АКТИВНЫЕ УЗЛЫ",
      "OPEN INCIDENTS": "ОТКРЫТЫЕ ИНЦИДЕНТЫ",
      "GRID LOAD": "НАГРУЗКА СЕТИ",
      "VS LAST CYCLE": "К ПРОШЛОМУ ЦИКЛУ",
      "LAST 24H": "ЗА 24 Ч",
      "NOMINAL RANGE": "НОМИНАЛЬНЫЙ ДИАПАЗОН",
      "PEAK 91%": "ПИК 91%",
      "Throughput monitor": "Монитор пропускной способности",
      "Sector load": "Нагрузка секторов",
      "Power distribution": "Распределение питания",
      "Recent transmissions": "Последние трансмиссии",
      "Incident log": "Журнал инцидентов",
      "Node matrix": "Матрица узлов",
      "AGGREGATE FLOW": "СУММАРНЫЙ ПОТОК",
      "MAINTENANCE WINDOW": "ОКНО ОБСЛУЖИВАНИЯ",
      "View schedule": "Посмотреть график",
      "ALL RECORDS →": "ВСЕ ЗАПИСИ →",
      "Sync grid": "Синхронизировать сеть",
      "Export": "Экспорт",
      "NO ANOMALIES": "АНОМАЛИЙ НЕТ",
      "PEAK 9.87 TB/S · 18 DEC": "ПИК 9,87 ТБ/С · 18 ДЕК",
      "Every transmission logged by the control core. Sort columns, filter by status or run a full-text scan.": "Каждая трансмиссия, записанная ядром. Сортируйте колонки, фильтруйте по статусу или запускайте поиск.",
      "TOTAL RECORDS": "ВСЕГО ЗАПИСЕЙ",
      "PENDING REVIEW": "НА ПРОВЕРКЕ",
      "TOTAL VOLUME": "ОБЩИЙ ОБЪЁМ",
      "TRANSMISSION RECORDS": "ЗАПИСИ ТРАНЗАКЦИЙ",
      "SEARCH ID, OPERATOR, SECTOR…": "ПОИСК ID, ОПЕРАТОРА, СЕКТОРА…",
      "ALL STATUS": "ВСЕ СТАТУСЫ",
      "LIVE FEED": "ЖИВОЙ ПОТОК",
      "Operator": "Оператор",
      "Sector": "Сектор",
      "Amount": "Сумма",
      "Status": "Статус",
      "Timestamp": "Время",
      "Actions": "Действия",
      "DEMO DATASET — All records are generated for template preview. Sorting, filtering, pagination and bulk selection are fully functional on the client side.": "ДЕМО-ДАННЫЕ — Все записи сгенерированы для предпросмотра шаблона. Сортировка, фильтрация, пагинация и массовый выбор работают на клиенте.",
      "Register a new operator, assign clearance and provision access modules.": "Зарегистрируйте оператора, назначьте допуск и подключите модули доступа.",
      "OPERATOR IDENTITY": "ИДЕНТИЧНОСТЬ ОПЕРАТОРА",
      "ACCESS & PERMISSIONS": "ДОСТУП И ПРАВА",
      "PAYMENT CREDENTIALS": "ПЛАТЁЖНЫЕ ДАННЫЕ",
      "FIRST NAME": "ИМЯ",
      "LAST NAME": "ФАМИЛИЯ",
      "HOME SECTOR": "ДОМАШНИЙ СЕКТОР",
      "OPERATOR BIO": "БИО ОПЕРАТОРА",
      "Max 400 characters. Visible to supervisors only.": "Макс. 400 символов. Видно только супервизорам.",
      "CLEARANCE TIER": "УРОВЕНЬ ДОСТУПА",
      "SECURITY PROTOCOLS": "ПРОТОКОЛЫ БЕЗОПАСНОСТИ",
      "ENABLED MODULES": "ВКЛЮЧЁННЫЕ МОДУЛИ",
      "Modules can be adjusted later by a supervisor.": "Модули можно изменить позже.",
      "CREDIT CHIP ID": "ID КАРТЫ",
      "EXPIRY": "СРОК",
      "DAILY LIMIT": "ДНЕВНОЙ ЛИМИТ",
      "IDENTIFICATION UPLOAD": "ЗАГРУЗКА ДОКУМЕНТА",
      "DROP ID SCAN OR BROWSE": "ПЕРЕТАЩИТЕ СКАН ИЛИ ВЫБЕРИТЕ",
      "PNG / JPG / PDF — MAX 8 MB": "PNG / JPG / PDF — ДО 8 МБ",
      "I confirm the operator has signed the corporate loyalty agreement.": "Подтверждаю, что оператор подписал корпоративное соглашение.",
      "ENCRYPTED WITH AES-256 · EVERY CHANGE IS AUDIT LOGGED": "ШИФРОВАНИЕ AES-256 · КАЖДОЕ ИЗМЕНЕНИЕ В ЖУРНАЛЕ",
      "VALIDATION RULES": "ПРАВИЛА ВАЛИДАЦИИ",
      "LIVE PREVIEW": "ЖИВОЙ ПРОСМОТР",
      "PROFILE READY": "ПРОФИЛЬ ГОТОВ",
      "SECURITY NOTICE": "УВЕДОМЛЕНИЕ БЕЗОПАСНОСТИ",
      "Canvas-rendered telemetry with no external chart library. Palette follows the active accent signal.": "Телеметрия на canvas без внешних библиотек. Палитра следует активному акценту.",
      "Throughput · 30 days": "Пропускная способность · 30 дней",
      "Revenue trend": "Динамика выручки",
      "Node load distribution": "Распределение нагрузки узлов",
      "Traffic mix": "Структура трафика",
      "Traffic by shift": "Трафик по сменам",
      "Capacity gauges": "Индикаторы ёмкости",
      "Spark matrix": "Матрица спарклайнов",
      "Activity heatmap": "Тепловая карта активности",
      "AGGREGATE FLOW ": "СУММАРНЫЙ ПОТОК ",
      "Personnel dossier for KAI VOSS, administrator of the Neon District control node.": "Досье оператора KAI VOSS, администратора контрольного узла Neon District.",
      "ACTIVE": "АКТИВЕН",
      "LVL 05": "УР. 05",
      "Dossier": "Досье",
      "Privacy": "Приватность",
      "Message": "Сообщение",
      "Edit profile": "Изменить профиль",
      "OPERATOR STATISTICS": "СТАТИСТИКА ОПЕРАТОРА",
      "ACTIVE SESSIONS": "АКТИВНЫЕ СЕССИИ",
      "DANGER ZONE": "ОПАСНАЯ ЗОНА",
      "Authenticate to monitor nodes, sign transmissions and keep the Neon District relay running.": "Войдите, чтобы следить за узлами, подписывать трансмиссии и поддерживать реле Neon District.",
      "RESTRICTED NETWORK · SECTOR 01": "ЗАКРЫТАЯ СЕТЬ · СЕКТОР 01",
      "OPERATOR ID": "ID ОПЕРАТОРА",
      "PASSPHRASE": "ПАРОЛЬНАЯ ФРАЗА",
      "Remember this terminal": "Запомнить это устройство",
      "ENTER THE GRID": "ВОЙТИ В СЕТЬ",
      "Signal lost.": "Сигнал потерян.",
      "The route you requested does not exist or was purged from the grid.": "Запрошенный маршрут не существует или был удалён из сети.",
      "Return to dashboard": "Вернуться на дашборд",
      "Report route": "Сообщить о маршруте"
}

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

  /**
   * Plural-aware translation. Keys: key.one / key.few / key.many / key.other.
   * @param {string} key
   * @param {number} count
   * @param {Record<string, string|number>} [vars]
   * @returns {string}
   */
  function plural(key, count, vars) {
    var category = new Intl.PluralRules(language).select(count);
    var table = messages[primary];
    var value = table[key + "." + category] != null
      ? table[key + "." + category]
      : (table[key + ".other"] != null ? table[key + ".other"] : messages.en[key + ".other"]);
    if (value == null) return String(count);
    return String(value).replace(/\{(\w+)\}/g, function (match, name) {
      var all = Object.assign({ count: count }, vars || {});
      return all[name] != null ? String(all[name]) : match;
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

  function withTimezone(options) {
    var next = Object.assign({}, options || {});
    if (timezone && !next.timeZone) next.timeZone = timezone;
    return next;
  }

  function formatDate(value, options, localeOverride) {
    var date = toDate(value);
    if (!date) return "";

    return new Intl.DateTimeFormat(localeOverride || locale, withTimezone(options || {
      day: "2-digit",
      month: "short",
      year: "numeric"
    })).format(date).toUpperCase();
  }

  function formatTime(value, options, localeOverride) {
    var date = toDate(value);
    if (!date) return "";

    return new Intl.DateTimeFormat(localeOverride || locale, withTimezone(options || {
      hour: "2-digit",
      minute: "2-digit"
    })).format(date);
  }

  function formatDateTime(value) {
    var date = toDate(value);
    if (!date) return "";

    var day = new Intl.DateTimeFormat(locale, withTimezone({ day: "2-digit", month: "short" })).format(date);
    var time = new Intl.DateTimeFormat(locale, withTimezone({ hour: "2-digit", minute: "2-digit" })).format(date);
    return (day + " · " + time).toUpperCase();
  }

  function formatShortTime(value) {
    var date = toDate(value);
    if (!date) return "";

    return new Intl.DateTimeFormat(locale, withTimezone({ hour: "2-digit", minute: "2-digit" })).format(date).toUpperCase();
  }

  function usesHour12() {
    return new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hour12 === true;
  }

  function formatClock(value) {
    var date = toDate(value) || new Date();
    var options = { hour: "2-digit", minute: "2-digit", second: "2-digit" };

    if (usesHour12()) options.hour12 = true;
    else options.hourCycle = "h23";

    return new Intl.DateTimeFormat(locale, withTimezone(options)).format(date).toUpperCase();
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
  function applyPhrases(scope) {
    if (primary === "en") return;
    var phrases = messages[primary].__phrases || {};
    if (!Object.keys(phrases).length) return;

    var lookup = {};
    Object.keys(phrases).forEach(function (key) { lookup[key.toLowerCase()] = phrases[key]; });

    scope.querySelectorAll("[data-i18n-auto]").forEach(function (container) {
      var walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
      var nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);

      nodes.forEach(function (node) {
        var parent = node.parentElement;
        if (!parent) return;
        if (parent.closest("[data-i18n]") || parent.closest("script,style,code,pre")) return;
        var text = node.nodeValue.trim();
        if (!text || !lookup[text.toLowerCase()]) return;
        node.nodeValue = node.nodeValue.replace(text, lookup[text.toLowerCase()]);
      });
    });
  }

  function hasMessage(key) {
    return (messages[primary] && messages[primary][key] != null) || messages.en[key] != null;
  }

  function applyTranslations(root) {
    var scope = root || document;
    document.documentElement.lang = primary;
    document.documentElement.dir = ["ar", "he", "fa", "ur"].indexOf(primary) !== -1 ? "rtl" : "ltr";

    scope.querySelectorAll("[data-i18n-title]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n-title"));
    });

    scope.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (!hasMessage(key)) return;
      el.textContent = t(key);
    });

    applyPhrases(scope);

    scope.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      (el.getAttribute("data-i18n-attr") || "").split(";").forEach(function (pair) {
        var split = pair.indexOf(":");
        if (split === -1) return;
        var attr = pair.slice(0, split).trim();
        var key = pair.slice(split + 1).trim();
        if (attr && key && hasMessage(key)) el.setAttribute(attr, t(key));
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
    plural: plural,
    timezone: timezone || null,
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
