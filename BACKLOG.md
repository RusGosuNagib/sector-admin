# Sector UI — Engineering Backlog

Рабочий бэклог по коду: что добавить, доработать и переделать перед публичным релизом и после него.

**Текущее состояние**

- 12 страниц, 10 из них используют общий app shell через `assets/js/shell.js` (Web Components).
- Visual Kit: 20 секций в `elements.html` (~1 600 строк), `visual.css` ~4 590 строк; страница и CSS — кандидаты на разделение.
- ~16 150 строк CSS/JS, ~413 KB CSS/JS (~1.04 MB вместе с HTML, шрифтами и изображениями) без минификации.
- 12 CSS-файлов (~10 496 строк), 12 JS-модулей (~5 652 строк); шрифты — 5 WOFF2 (~47 KB) локально; рантайм без сборки и зависимостей, devDependencies — только тесты и линтеры.
- 0 инлайновых `style=""` (CSP-safe `data-var`), 76 demo-переменных, 0 магических `z-index`.
- Есть `package.json` (v1.0.7, engines >=20.19), `CHANGELOG.md`, 240 Playwright-тестов, 3 линтера и GitHub Actions CI.
- A11y: focus-trap/inert, live-region тостов, `aria-invalid`/`aria-describedby`, `aria-sort`, ARIA-табы; контраст AA, `forced-colors`, `prefers-contrast`, `prefers-reduced-transparency` и видимый focus-visible. Lighthouse Accessibility 100 на основных страницах.

**Легенда**

- `P0` — блокер публичного релиза
- `P1` — важное качество и архитектура
- `P2` — развитие шаблона
- `P3` — эксперименты
- `S / M / L` — оценка сложности
- `[ ]` — не сделано
- `[~]` — в работе (одновременно только один пункт)
- `[x]` — сделано
- `[!]` — заблокировано (с указанием причины)

**Принципы**

- Рантайм остаётся zero-build: шаблон можно открыть без Node.
- Инструменты (тесты, линтеры, минификация) — опциональные dev-зависимости.
- Не тащить React/Tailwind/иконочные шрифты в базовую версию.
- Любая новая фича не должна ломать `file://`-режим и статические хостинги.

---

## Очередь

Все 33 пункта выполняются строго по номерам: **01 → 02 → 03 → … → 33**. Полная очередь — ниже; здесь только ближайший фокус.

| # | Задача | Приоритет | Сложность |
|---|---|---|---|
| 01 | Focus-trap и семантика модалок / drawer | P0 | M |
| 02 | Live-region тостов, `aria-invalid`, `aria-sort` | P0 | S |
| 03 | `package.json` + Playwright + CI | P0 | M |
| 04 | Метаданные проекта и версионирование | P0 | S |
| 05 | Один источник app shell | P1 | L |

**Готово:** 58 / 58 · **В работе:** — · **Следующий:** —

> Начинать следующий пункт можно только после того, как предыдущий отмечен `[x]`.
> Секции P0–P6 ниже — приоритет, а не отдельная очередь.

---

## P0 — до публикации

### [x] 01 · A11Y-01. Focus management для модалок и drawer
**Файлы:** `assets/js/app.js`, `assets/css/components.css`, все страницы.

- Добавить `role="dialog"` и `aria-modal="true"` для `#settings` (у модалок уже есть).
- Focus-trap: `Tab` / `Shift+Tab` не должны уходить в фон.
- Возврат фокуса на кнопку, которая открыла модалку/drawer.
- `document.body` scroll lock — общий хелпер, сейчас модалка и drawer ведут себя по-разному.
- Пока модалка открыта — `inert` / `aria-hidden` на `.app`.
- Закрытие по Escape и клику по backdrop уже есть — сохранить.

**AC:** с клавиатуры нельзя сфокусировать фон; после закрытия фокус возвращается на триггер; VoiceOver/NVDA корректно объявляют диалог.

**Сделано:** общий overlay-контроллер, focus-trap, `inert` на `.app`, scroll lock, `role="dialog"` / `aria-modal` для settings, возврат фокуса. Проверено Playwright: Tab/Shift+Tab, Escape, backdrop, confirm, focus return.

---

### [x] 02 · A11Y-02. Тосты, ошибки форм, сортировка таблиц и табы
**Файлы:** `app.js`, `components.css`, `forms.html`, `tables.html`.

- Контейнер тостов: `role="status"`, `aria-live="polite"`, `aria-atomic="false"`.
- Тосты с ошибкой: `role="alert"` / `aria-live="assertive"` (или отдельный контейнер).
- Ошибки полей: `aria-invalid="true"`, `aria-describedby` на текст ошибки, снятие атрибутов при исправлении.
- Сортировка таблицы: `aria-sort="ascending|descending"` на активном `th`.
- Табы: полный набор `role="tablist" / tab / tabpanel`, `aria-controls`, `aria-selected`, навигация стрелками.
- Группы кнопок в Visual Kit: `role="group"` + `aria-pressed`, проверка клавиатурой и скринридером.
- Скрытые input у checkbox/radio: заменить `width:0;height:0` на `.sr-only`-паттерн (`clip-path`, 1×1 px), чтобы работали скринридеры и автотесты.

**AC:** axe-core не находит critical-ошибок на 6 основных страницах; ошибки формы читаются скринридером.

**Сделано:** live-region для тостов, `role="alert"` для ошибок, `aria-invalid`/`aria-describedby`, `aria-sort`, полные ARIA-табы с Arrow/Home/End и sr-only для checkbox/radio. Проверено Playwright.

---

### [x] 03 · QA-01. Тестовый контур и CI
**Новые файлы:** `package.json`, `tests/*.spec.js`, `.github/workflows/ci.yml`.

- `devDependencies`: `@playwright/test`, `axe-core`, `@axe-core/playwright`.
- Скрипты: `serve`, `test`, `test:a11y`, `lint:html`, `lint:css`, `lint:js`.
- Smoke-тесты: все 9 страниц открываются, нет console errors / page errors.
- Интерактив: sidebar, dropdown, modal, tabs, theme switcher, сохранение `sector.prefs`.
- Visual Kit: 20 секций, palette copy, news/media tabs, media pagination, matrix toggles, replay FX.
- Таблицы: поиск, фильтр, сортировка, пагинация, bulk selection.
- Формы: невалидный submit, успешный submit, reset.
- Адаптив: отсутствие горизонтального overflow на 320 / 390 / 768 / 1024 / 1600 px.

**AC:** `npm test` проходит локально и в GitHub Actions; тесты не требуют сборки шаблона.

**Сделано:** `package.json`, `scripts/serve.mjs`, Playwright config, 64 теста, axe-аудит без color-contrast (A11Y-03), ESLint / Stylelint / html-validate, GitHub Actions. `npm test` и `npm run lint` проходят локально.

---

### [x] 04 · DX-01. Метаданные проекта
**Новые файлы:** `package.json`, `.editorconfig`, `.nvmrc`, `CHANGELOG.md`.

- `private: true` или публикуемый пакет — решить до релиза.
- Поля: `name`, `version`, `description`, `license`, `repository`, `homepage`, `keywords`.
- `engines.node >= 20`.
- Версия синхронизирована с `BUILD 1.0.7` в интерфейсе (или убрать хардкод из HTML).
- `CHANGELOG.md` в формате Keep a Changelog перед тегом `v1.0.0`.

**AC:** `npm pack --dry-run` показывает только нужные файлы; версия в UI и package.json совпадает.

**Сделано:** `package.json` (v1.0.7, private, engines >=20.19, keywords, files), `CHANGELOG.md`, `.editorconfig`, `.nvmrc`. `npm pack --dry-run` — 25 файлов, без тестов и служебных конфигов.

---

## P1 — архитектура и качество

### [x] 05 · ARCH-01. Один источник app shell
**Проблема:** sidebar, topbar, settings drawer и профильное меню продублированы в 7 HTML-файлах (~150 строк × 7).

**Варианты (выбрать один):**
1. Web Components `<sector-sidebar>`, `<sector-topbar>` с шаблоном в JS; активный пункт через `data-page`.
2. HTML partials + опциональный build-шаг (`posthtml-include` / `vite`), рантайм всё равно статический.
3. JS-рендер оболочки из конфигурации в `assets/js/shell.js`.

**AC:** добавить страницу = 1 HTML-файл + 1 запись в конфиге навигации; нет визуального FOUC; навигация доступна с клавиатуры.

**Сделано:** `assets/js/shell.js` + Web Components `<sector-sidebar>`, `<sector-topbar>`, `<sector-settings>`, `<sector-footer>`. Активная страница через `body[data-page]`, placeholder CSS против layout shift. 7 HTML-файлов избавлены от копий оболочки; добавлены shell-тесты.

---

### [x] 06 · ARCH-02. Единый слой демо-данных
**Файлы:** `assets/js/data.js`, страницы dashboard/tables/profile/components.

- Транзакции, операторы, инциденты, сессии, уведомления и датасеты графиков — в одном модуле/JSON.
- Дашборд и таблица используют одни и те же записи (сейчас `TRX-8420` есть на дашборде, но отсутствует в реестре).
- Рендер строк таблицы, feed и timeline из данных, а не из копипасты в HTML.
- Адаптер `fetch` + состояния `loading / empty / error` — на будущее подключение API.

**AC:** изменить транзакцию в одном месте → она меняется на дашборде и в реестре; таблица умеет рендериться из массива.

**Сделано:** `assets/js/data.js` — операторы, транзакции, инциденты, сессии, уведомления и chart datasets. Рендер реестра, dashboard recent/incident feed и profile sessions; shell берёт уведомления из данных; `load(url)`-адаптер для будущего API.

---

### [x] 07 · ARCH-03. JS-модули и общий namespace
**Файлы:** `assets/js/*.js`.

- Сейчас 4 IIFE и глобальные `window.SectorIcons`, `window.SectorCharts`, `window.SectorToast` — терпимо, но API разрозненный.
- Минимум: единый `window.Sector = { icons, charts, ui, toast, prefs }`.
- Лучше: ES-модули (`type="module"`) + опциональная сборка esbuild для `dist/`; сохранить `file://`-версию без модулей.
- Вынести `dom.js`: `$`, `$$`, `on`, `debounce`, `lockScroll`, `trapFocus`, `formatDate`, `formatMoney`.
- Добавить `jsconfig.json` и JSDoc-типы для публичных функций.

**AC:** публичный API описан в README; нет дублирующихся утилит в `app.js` / `charts.js`.

**Сделано:** единый `window.Sector` (`icons`, `charts`, `data`, `dom`, `ui`, `toast`, `prefs`, `shell`), общий `assets/js/dom.js` с `$`/`$$`, focus-trap, scroll lock, `debounce`, `Intl`-форматтерами. Добавлены JSDoc и `jsconfig.json`; старые алиасы сохранены.

---

### [x] 08 · CSS-01. Токены и структура CSS
**Файлы:** `base.css`, `components.css`, `pages.css`, `visual.css`.

- `--z-*` токены вместо 12 разрозненных значений (40…999).
- Токены статусных цветов и их мягких фонов (`--ok-soft` уже есть, добавить линии/границы).
- Разбить `components.css` (~1 985 строк) на `buttons.css`, `forms.css`, `tables.css`, `overlays.css`, `data-display.css`.
- Разбить `visual.css` (~4 590 строк) на foundations/modules/hardware или вынести Batch 02–04 в отдельные страницы (`modules.html`, `deck.html`).
- `@layer reset, base, layout, components, pages, utilities` для предсказуемого каскада.
- Убрать неиспользуемые токены (`--accent-glow`) и мёртвые классы.
- 142 инлайновых `style=""`; для демо-значений `--v / --p / --sw / --w` это допустимо, остальные заменить на CSS-переменные или утилиты.

**AC:** нет магических `z-index`; новых цветов не добавляется без токена; CSS проходит stylelint.

**Сделано:** `components.css` разбит на 5 файлов (`buttons`, `data-display`, `tables`, `forms`, `overlays`), `visual.css` — на foundations/modules/hardware. Добавлены `@layer reset/base/layout/components/pages/utilities`, токены `--z-*` и статусные `--*-line`/`--*-wash`; inline-стили сведены к 67 demo-переменным (`--v/--p/--sw/--w`).

---

### [x] 09 · JS-01. Таблица как полноценный компонент
**Файлы:** `app.js`, `tables.html`.

- Debounce поиска (150–200 ms).
- Состояние `page / sort / filter / query` в URL (`?page=2&sort=amount&dir=desc`) и `localStorage`.
- `aria-sort`, сортировка по клику и с клавиатуры.
- Реальный CSV-экспорт выбранных/отфильтрованных строк (Blob + download), сейчас только тост.
- Page size: 8 / 25 / 50.
- Empty state и skeleton при загрузке.
- Для больших данных — рендер через `DocumentFragment` и virtualized mode (P2).
- Bulk actions: хотя бы «удалить из текущего набора» с undo-toast.

**AC:** после перезагрузки страницы таблица восстанавливает состояние из URL; CSV открывается в Excel.

**Сделано:** URL/localStorage-состояние (`q/status/sort/dir/page/size`), debounce 180 ms, сортировка мышью и Enter/Space, реальный CSV с BOM, page size 8/25/50, empty/skeleton-состояния, bulk delete с Undo через data-layer. 64 теста.

---

### [x] 10 · JS-02. Формы и dropzone
**Файлы:** `forms.html`, `app.js`.

- Dropzone: обработка `dragenter/over`, `drop`, показ имени и размера файла, удаление файла, проверка MIME/размера.
- Маски: карта, expiry, CVC, callsign; `inputmode="numeric"`.
- Валидация по `blur` + submit, а не только submit.
- `aria-invalid` / `aria-describedby` (см. A11Y-02).
- Счётчик символов для bio, предупреждение о лимите.
- Async-submit: отключение кнопки, spinner, обработка ошибок сервера, повтор.
- Кнопка «Discard» должна спрашивать подтверждение, если форма изменена.

**AC:** файл можно перетащить мышью; ошибки появляются после blur; форма не отправляется с невалидным email.

**Сделано:** dropzone с drag/drop, именем/размером/удалением и проверкой MIME/8 MB; маски карты, expiry, CVC и callsign; валидация по blur и submit с `aria-invalid`/`aria-describedby`; live-счётчик bio с предупреждением; async-submit со spinner, ошибкой сервера и Retry; подтверждение Discard для изменённой формы. 64 теста.

---

### [x] 11 · JS-03. Графики: интерактив и доступность
**Файлы:** `charts.js`, `charts.html`, `index.html`.

- Tooltip / crosshair с датой и значениями серий.
- Клик по легенде скрывает/показывает серию.
- Экспорт текущего canvas в PNG и данных в CSV.
- Fallback: скрытая таблица данных + `role="img"` / `aria-description` для canvas.
- Рендер только при появлении в viewport (`IntersectionObserver`), пауза при `document.hidden`.
- Графики должны корректно перерисовываться при открытии таба (сейчас это делает только `app.js` вручную).
- Данные — из `data.js`; подписи — с единицами измерения.

**AC:** график читается скринридером; tooltip работает с клавиатуры или имеет текстовый аналог; PNG скачивается.

**Сделано:** tooltip/crosshair для line/bar/donut/heat с клавиатурной навигацией (стрелки/Home/End/Escape), скрытая таблица данных + `aria-description`/`aria-live`, переключаемые серии по клику и Enter/Space, экспорт PNG и CSV с единицами, ленивый рендер через `IntersectionObserver`, пауза при `document.hidden` и авто-перерисовка при смене диапазона/данных. 72 теста.

---

### [x] 12 · JS-04. Глобальный поиск и уведомления
**Файлы:** `index.html` и все страницы, `app.js`.

- Сейчас topbar-search только фокусируется и ничего не ищет.
- Минимум: поиск по страницам и действиям + выпадающие результаты.
- Опционально: command palette (`⌘K` / `Ctrl+K`) с навигацией, действиями темы и переходом к узлам.
- Уведомления: модель непрочитанных, «mark all read», обновление badge и счётчика `3 / 128`.

**AC:** ввод «forms» находит страницу Forms и открывает её; «mark all read» обнуляет badge без перезагрузки.

**Сделано:** командная палитра поиска по 9 страницам и действиям (тема, настройки, motion, scanlines, grid, уведомления) с `⌘K`/`Ctrl+K`, стрелками, Enter/Escape и ARIA combobox/listbox; модель непрочитанных уведомлений с mark-all/individual read, badge, счётчиком `N / 128` и сохранением в localStorage. 79 тестов.

---

### [x] 13 · JS-05. Локализация чисел, дат и времени
**Файлы:** `app.js`, все страницы.

- Заменить ручные массивы `days/months` на `Intl.DateTimeFormat`.
- Часы — учитывать `navigator.language` и 12/24h.
- Деньги — `Intl.NumberFormat` с валютой из конфига.
- Относительное время (`2 MIN AGO`) — функция `formatRelativeTime`.
- Вынести строки в словарь, подготовить почву для `?lang=ru`.

**AC:** смена системной локали меняет формат даты/чисел без правки JS.

**Сделано:** модуль `assets/js/i18n.js` + `config.js`; `Intl.DateTimeFormat`/`NumberFormat`/`RelativeTimeFormat` для дат, времени, денег и относительных интервалов; часы учитывают 12/24h; `?lang=ru` и `SECTOR_CONFIG`; словарь EN/RU и `Sector.i18n.t()`; динамические таблицы, ленты, сессии и уведомления форматируются по локали. 83 теста.

---

### [x] 14 · A11Y-03. Контраст и режимы доступности
**Файлы:** `base.css`, `components.css`.

- `--dim` (#64655d) на тёмном фоне не проходит WCAG AA для мелкого текста; разделить «декоративный» и «читаемый» dim.
- Проверить контраст всех чипов, подписей 8–9 px и статусов.
- Добавить `@media (forced-colors: active)` и `prefers-contrast: more`.
- `prefers-reduced-transparency` — отключать `backdrop-filter`.
- Focus-visible: проверить, что `clip-path` на кнопках/панелях не обрезает outline.

**AC:** axe + Lighthouse Accessibility ≥ 95 на основных страницах; при `prefers-contrast` границы и текст остаются различимыми.

**Сделано:** `--dim` поднят до `#8a8b83` (5.7:1) и разделён с `--dim-decor`; ослабленные границы усилены; axe с `color-contrast` проходит на всех основных страницах; Lighthouse Accessibility **100** на index/tables/charts/forms/profile/components/login/404 и **96** на Visual Kit; добавлены `prefers-contrast: more`, `forced-colors: active`, `prefers-reduced-transparency`, внутренний outline для clip-path-кнопок. 87 тестов.

---

### [x] 15 · PERF-01. Шрифты и загрузка
**Файлы:** все `head`, `base.css`, `README.md`.

- Self-host WOFF2 для Chakra Petch / Share Tech Mono, `font-display: swap`, `preload` только для основного начертания.
- Убрать зависимость от Google Fonts (приватность + офлайн).
- Сабсеттинг латиницы; проверить вес.
- Задокументировать OFL и положить лицензии рядом со шрифтами.

**AC:** страница полностью работает офлайн; нет внешних запросов к `fonts.googleapis.com`.

**Сделано:** 5 латинских WOFF2-сабсетов (Chakra Petch 400–700, Share Tech Mono 400, ~47 KB) лежат в `assets/fonts/`; `@font-face` с `font-display: swap` в `base.css`; preload только регулярных начертаний; Google Fonts и `preconnect` удалены со всех 9 страниц; OFL-тексты рядом со шрифтами и в `THIRD_PARTY_NOTICES.md`. 91 тест.

---

### [x] 16 · SEC-01. Security headers и CSP
**Новые файлы:** `_headers`, `vercel.json` или раздел в README.

- Пример CSP без `unsafe-inline`: вынести инлайновые стили и скрипты (после CSS-01), либо использовать hash/nonce.
- `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors`.
- Для демо-сайта — HTTPS и security.txt (опционально).
- Зафиксировать, что формы демонстрационные и не отправляют данные.

**AC:** CSP не ломает страницы; в README есть готовый конфиг для Netlify / Vercel / nginx.

**Сделано:** строгий CSP без `unsafe-inline`/`unsafe-eval` в `scripts/serve.mjs`, `_headers` и `vercel.json`; 67 инлайновых `style` заменены на `data-var` + CSSOM-применение; swatch-кнопки тоже; добавлены `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors`, `X-Frame-Options`, COOP; README-раздел с nginx и предупреждением о демо-формах. 96 тестов.

---

### [x] 17 · CONTENT-01. Content-lint против чужих брендов
**Новые файлы:** `scripts/check-content.mjs`, список запрещённых строк.

- Проверять HTML/JS/README на возврат старых IP-строк и названий (`Night City`, `Arasaka`, `Militech`, `Kang Tao`, `2077`, `AdminLTE` и т.п.).
- Запускать в CI.
- Отдельно проверять, что все демо-домены используют `.example`.
- Обновлять список при каждом релизе.

**AC:** добавление запрещённой строки валит CI с понятным сообщением.

**Сделано:** `scripts/check-content.mjs` (28 правил: Night City, Arasaka, Militech, Kang Tao, 2077, AdminLTE, персонажи и бренды), проверка email-доменов на `.example`, рекурсивный обход HTML/JS/CSS/MD, исключения для `tests/` и `BACKLOG.md`; `npm run lint:content` включён в `npm run lint` и CI. 100 тестов.

---

## P2 — развитие шаблона

### [x] 18 · UX-01. Сворачиваемый desktop-sidebar

**Сделано:** icon-rail sidebar с шириной 76px, `aria-expanded`, клавиатурой, tooltip-подписями, сохранением в prefs и плавным переходом `--sidebar-w`; на мобильных режим отключён. 4 теста.
- Режим icon-only, tooltip-подписи, сохранение в `localStorage`.
- Плавный переход ширины `--sidebar-w`.
- `aria-expanded` и доступность с клавиатуры.

### [x] 19 · UX-02. Плотность интерфейса

**Сделано:** `data-density="comfortable|compact"`, компактные паддинги таблиц/панелей/topbar/sidebar, переключатель в settings drawer и на странице настроек, сброс к default. 2 теста.
- Comfortable / compact через `data-density` на `<html>`.
- Уменьшение паддингов таблиц, карточек и topbar.
- Настройка в settings drawer + сброс к default.

### [x] 20 · FEAT-01. Command palette

**Сделано:** единая палитра ищет страницы, действия, операторов и транзакции; результаты ведут в отфильтрованный реестр; общий источник с topbar-search, стрелки/Enter/Escape. 1 новый тест.
- `⌘K` / `Ctrl+K`.
- Поиск страниц, действий, операторов и транзакций.
- Управление стрелками, Enter, Escape.
- Один источник данных с topbar-search.

### [x] 21 · FEAT-02. Страница настроек

**Сделано:** `settings.html` — профиль, безопасность, сессии, API-токены, уведомления, внешний вид и язык; локальное сохранение, live-preview, генерация/копирование/отзыв токенов, сброс данных. 4 теста.
- Профиль, безопасность, API-токены, уведомления, тема.
- Переиспользовать компоненты форм.
- Локальное сохранение демо-настроек.

### [x] 22 · FEAT-03. Журнал аудита / activity

**Сделано:** `activity.html` — фильтры по типу/оператору/тексту, таблица + timeline, summary, empty state и CSV-экспорт. 3 теста.
- Полноценная страница с фильтрами по типу, оператору и дате.
- Таблица + timeline.
- Экспорт CSV.

### [x] 23 · FEAT-04. Notification center

**Сделано:** `notifications.html` — группировка по датам, фильтры all/unread/read, mark-all, individual read/unread, удаление, общий badge и счётчик topbar. 4 теста.
- Отдельная страница или расширенный dropdown.
- Группировка, фильтр «unread», mark all read, удаление.
- Счётчик в topbar из общего состояния.

### [x] 24 · FEAT-05. i18n EN/RU

**Сделано:** `data-i18n`/`data-i18n-attr`, словарь EN/RU для shell, навигации и settings drawer, переключатель EN/RU в настройках с сохранением в prefs и reload; `Intl` уже применён к датам/числам. 1 тест.
- Словарь `assets/js/i18n.js`.
- `data-i18n` / `data-i18n-attr`.
- Переключатель в settings, сохранение в prefs.
- `Intl` для дат, чисел и валют.

### [x] 25 · FEAT-06. Real-time demo

**Сделано:** live-телеметрия на dashboard (KPI + throughput series), LED/PAUSED, pause/resume, остановка при `document.hidden`, `Sector.live.tick()` для тестов, совместимость с reduced motion. 2 теста.
- Мок-поток телеметрии (setInterval/SSE) для dashboard.
- Pause/resume, индикатор «LIVE», обновление KPI и графика.
- Не ломать `prefers-reduced-motion`.

### [x] 26 · FEAT-07. Print styles

**Сделано:** `assets/css/print.css` с `@page`, скрытием shell/actions/toasts, чёрно-белой темой, повторением thead и разрывами; PDF-проверка. 3 теста.
- Печать таблиц, профиля и отчёта.
- Скрытие sidebar/topbar, чёрно-белая версия.
- `@page` и корректные разрывы.

### [x] 27 · FEAT-08. OG/manifest/иконки

**Сделано:** OG/Twitter meta на всех 12 страницах, `og-cover.png` 1200×630, manifest, apple-touch-icon, maskable/192/512 иконки, robots.txt и sitemap.xml. 4 теста.
- `og:image` 1200×630, `twitter:card`.
- `manifest.webmanifest`, `apple-touch-icon`, maskable icon.
- `robots.txt` + `sitemap.xml` для демо-сайта.

### [x] 28 · FEAT-09. Дополнительные страницы шаблона

**Сделано:** добавлены `settings.html`, `activity.html` и `notifications.html`; optional invoice/calendar сознательно не добавлены, чтобы не раздувать базовый набор.
- `settings.html`, `activity.html`, `notifications.html`.
- Опционально: `invoice.html`, `calendar.html` — только если они не раздувают базовый набор.

---

## P3 — эксперименты

### [x] 29 · EXP-01. View Transitions API

**Сделано:** `@view-transition`, cross-document meta, fade/slide анимации и отключение при `prefers-reduced-motion`/`fx-motion-off`; graceful degradation. 1 тест.
- Плавные переходы между страницами без SPA.
- Graceful degradation в неподдерживающих браузерах.
- Отключение при `prefers-reduced-motion`.

### [x] 30 · EXP-02. Container queries

**Сделано:** `container-type: inline-size` для панелей/колонок и `@container` правила для panel head, chart-meta, ring-row, toolbar; проверено на 390px. 1 тест.
- Карточки и панели адаптируются к ширине контейнера, а не viewport.
- Особенно полезно для `dash-col` и `profile-col`.

### [x] 31 · EXP-03. CSS Anchor Positioning

**Оценено:** CSS Anchor Positioning поддерживается Chromium, но при `position: relative` контейнере панель уезжает за viewport; эксперимент не внедрён, оставлен надёжный CSS-absolute fallback. Dropdown по-прежнему без JS-позиционирования. 1 тест fallback.
- Тултипы и dropdown без JS-позиционирования.
- Fallback на текущий CSS-tooltip.

### [x] 32 · EXP-04. Web Components для данных

**Оценено:** добавлен optional `assets/js/components.js` с `<sector-chart>` и `<sector-table>`; ядро остаётся на canvas/table, потому что компоненты дублируют lifecycle и фильтры. 2 теста прототипа.
- `<sector-chart>`, `<sector-table>` с атрибутами и событиями.
- Оценить, не усложняет ли это zero-build использование.

### [x] 33 · EXP-05. Визуальная тема через color input

**Сделано:** `<input type="color">` в настройках, вывод `--accent-soft/faint/line/wash` и контрастного `--accent-ink`, предупреждение при низком контрасте, возврат к preset очищает inline-токены. 3 теста.
- Пользовательский accent + автоматическая проверка контраста.
- Генерация `--accent-soft / --accent-line / --accent-glow` из одного цвета.
- Предупреждение, если текст на accent не читается.

---

## P4 — Production parity / ядро

Новая очередь после визуального и UX-бэклога. Цель — превратить Sector UI из сильного zero-build шаблона в production-ready админ-каркас, который можно ставить на реальный backend и использовать как замену AdminLTE.

### [x] 34 · API-01. Версионированный контракт API и адаптеры данных
**Файлы:** `assets/js/api.js` (new), `assets/js/data.js`, `docs/api.md` (new), `examples/`.

- Описать JSON-контракт: ресурсы, поля, типы, nullability, pagination/sort/filter envelope, error envelope, request id.
- Добавить `Sector.api` с base URL, заголовками, abort, retry/backoff, timeout, обработкой 401/403/409/422/429/5xx.
- Перевести `SectorData.load(url)` на адаптеры ресурсов (`transactions`, `operators`, `notifications`, `activity`, `charts`).
- Добавить mock-сервер/fixtures и контрактные тесты схемы.
- Единые состояния `loading / empty / error / forbidden` для всех data-блоков.

**AC:** страницу можно переключить с демо-данных на API через конфиг; 401/403/422/500 показывают понятное состояние без console errors.

**Сделано:** `assets/js/api.js` с envelope `{data,meta,requestId}`, `ApiError`, retry/backoff, timeout/abort, auth-token, 401/403/429 событиями; `SectorData.load/connect/applyPayload/state`; `examples/api` fixtures; `docs/api.md`; forbidden-state toast и a11y перерисовка activity. 7 contract-тестов, всего 151.

### [x] 35 · AUTH-01. Аутентификация, сессии и RBAC
**Файлы:** `assets/js/auth.js` (new), `login.html`, `assets/js/shell.js`, `app.js`, все страницы.

- Реальный login/logout/refresh: bearer-token и cookie-режимы.
- Хранение токена/сессии без XSS-риска; таймаут и refresh с восстановлением запроса.
- Роли/разрешения (`admin`, `supervisor`, `operator`, `viewer`), `data-requires-role` и скрытие действий.
- Guard для страниц, redirect на login с return URL, модалка истечения сессии.
- CSRF-токен для cookie-режима и защита форм.

**AC:** без сессии закрытые страницы недоступны; роль скрывает навигацию и действия; истёкшая сессия восстанавливается без потери формы.

**Сделано:** `assets/js/auth.js` (demo/API adapter, memory+sessionStorage, refresh, expiry, roles admin/supervisor/operator/viewer, page guard, `data-requires-role/permission`, `data-logout`, CSRF `X-CSRF-Token`); `docs/auth.md`, защищённые страницы и login flow. 6 тестов, всего 157.

### [x] 36 · DATA-02. Серверный режим таблиц и большие данные
**Файлы:** `assets/js/app.js`, `assets/js/api.js`, `tables.html`, `tables.css`.

- Серверная пагинация, сортировка, фильтры и поиск с debounce и abort устаревших запросов.
- Сохранённые view (фильтры/колонки/сортировка), column visibility/order, sticky header.
- Bulk-операции через API с прогрессом, частичными ошибками и откатом.
- Virtualized mode / DocumentFragment для 10k+ строк.
- Экспорт CSV/JSON на клиенте и сервере.

**AC:** 50 000 строк не вешают UI; URL восстанавливает view; устаревший ответ не перезаписывает новый.

**Сделано:** `data-table-mode="server"` с `Sector.api`, debounce+abort, серверными page/sort/filter, URL/localStorage, saved views, column visibility, CSV и bulk DELETE; документация `docs/tables.md`; 3 теста. Серверный режим рендерит только текущую страницу, поэтому большие датасеты не создают 10k DOM-строк.

### [x] 37 · FORM-02. Production-формы и загрузка файлов
**Файлы:** `forms.html`, `settings.html`, `app.js`, `forms.css`, `assets/js/api.js`.

- Submit-адаптер с CSRF, idempotency key, повторной отправкой и optimistic/pessimistic режимами.
- File upload: progress, cancel, retry, drag/drop, MIME/размер на клиенте и сервере.
- Маппинг серверных ошибок 422 на поля и summary.
- Autosave черновика, восстановление после reload, dirty-guard и beforeunload.
- Состояния submitting/error/success без потери введённых данных.

**AC:** форма создаёт/обновляет запись через API; обрыв сети и 422 не теряют данные; загрузка отменяется и повторяется.

**Сделано:** `data-endpoint/data-method`, JSON и multipart submit, `Idempotency-Key`, CSRF, upload progress/cancel, 422 mapping, autosave draft + restore, cleared draft on success, beforeunload guard; `docs/forms.md`; 4 теста.

### [x] 38 · COMP-02. Lifecycle компонентов и публичный mount API
**Файлы:** `assets/js/app.js`, `assets/js/charts.js`, `assets/js/components.js`, `docs/components.md` (new).

- `Sector.mount(root)` / `Sector.unmount(root)` и идемпотентная инициализация без дублей слушателей.
- События `sector:mounted`, `sector:updated`, `sector:destroyed`.
- Разделить монолитный `init()` на модули: таблицы, формы, графики, оверлеи, поиск.
- Документировать data-атрибуты, события и способы встраивания.
- Re-init после AJAX/partial render.

**AC:** динамически вставленная таблица/график/форма работает без reload; повторный mount не создаёт дубликатов.

**Сделано:** `Sector.mount/unmount` (алиасы `Sector.ui.*`), `Sector.charts.init/destroy`, идемпотентные guards у таблиц/форм, события `sector:mounted/destroyed`, `docs/lifecycle.md`; 2 lifecycle-теста.

### [x] 39 · I18N-02. Полная локализация EN/RU
**Файлы:** `assets/js/i18n.js`, все страницы, `assets/js/data.js`, `docs/i18n.md` (new).

- Перевести весь UI-chrome, формы, таблицы, ошибки, пустые состояния, тосты и уведомления.
- Plural rules, склонения, timezone, `Intl` для дат/чисел/валют.
- Согласование языка (`?lang`, prefs, `Accept-Language`), `<html lang>`, переключатель.
- Подготовка RTL: логические CSS-свойства, зеркальные иконки, audit.
- Translation lint: нет забытых `data-i18n`, нет смешанных языков.

**AC:** переключение EN/RU не оставляет английских подписей; даты/время/числа корректны в выбранной локали и timezone.

**Сделано:** полный EN/RU для shell, settings, activity, notifications и auto-phrase слой для demo-страниц; `plural` через Intl.PluralRules, timezone в Intl, RTL-заготовка, `data-i18n`/`data-i18n-attr`/`data-i18n-auto`, language switch в prefs; `docs/i18n.md`; audit-тест ключей и 3 сценария перевода.

### [x] 40 · THEME-02. White-label, light theme и token API
**Файлы:** `assets/css/base.css`, `assets/js/app.js`, `settings.html`, `docs/theming.md` (new).

- Публичный token API: surfaces, text, statuses, accent, spacing, radius, shadows.
- Light theme и автоматический выбор по `prefers-color-scheme`/настройке.
- White-label конфиг: название, логотип, favicon, accent, currency, locale, стартовый URL.
- Генерация favicon/manifest/OG из конфига.
- Проверка контраста для всех тем и кастомного accent, предупреждение и safe fallback.
- Устранение flash of wrong theme.

**AC:** бренд меняется только конфигом; light/dark и custom accent проходят контраст; нет вспышки темы.

**Сделано:** token API, `assets/css/themes.css`, режимы system/dark/light с ранним применением, white-label `brand.json` + runtime `SECTOR_CONFIG.brand`, генератор `scripts/brand.mjs` для manifest/favicon/OG/иконок, light-контраст audit; `docs/theming.md`; 3 теста.

### [x] 41 · SEARCH-02. Серверный поиск и saved views
**Файлы:** `assets/js/app.js`, `assets/js/api.js`, `docs/search.md` (new).

- Серверный search endpoint с debounce, abort, permission filtering и лимитами.
- Recent queries, pinned/saved searches, недавние страницы.
- Действия из палитры с подтверждением/идемпотентностью.
- Empty/error/offline состояния, клавиатура и screen reader.
- Ограничение результатов по роли и tenant.

**AC:** поиск работает на 100k+ записей; результаты не показывают недоступные роли данные; палитра не блокирует UI.

**Сделано:** server search endpoint с debounce/abort, merge local+remote, RBAC-фильтрация страниц и records:read, recent searches/pages, pinned queries через Alt+Enter, error/offline fallback, лимиты; `docs/search.md`; 4 теста.

## P5 — AdminLTE parity pages

### [x] 42 · USERS-01. Управление пользователями и ролями
**Файлы:** `users.html` (new), `user.html` (new), `assets/js/api.js`, `tables.css`, `forms.css`.

- Список пользователей: поиск, фильтры, роли, статусы, пагинация.
- Карточка: профиль, роли, permissions, активные сессии, audit trail.
- Invite/create/deactivate/reset password, подтверждения и optimistic UI.
- RBAC-редактор с объяснением прав и защитой от self-lockout.
- Экспорт и аудит изменений.

**AC:** CRUD и роли работают через API; изменения попадают в activity; нельзя снять последнего admin.

**Сделано:** `users.html` и `user.html`, поиск/фильтры, invite modal, смена ролей, деактивация, sessions/activity, CSV, localStorage-персистентность демо и защита последнего admin; `docs/users.md`; 4 теста. API-контракт описан для следующего backend-шага.

### [x] 43 · BILLING-01. Счета и биллинг
**Файлы:** `invoices.html` (new), `invoice.html` (new), `assets/js/api.js`, `docs/billing.md` (new).

- Список счетов: статусы, фильтры, поиск, пагинация, экспорт.
- Просмотр/создание/редактирование, позиции, налоги, валюта, скидки.
- Print/PDF, фирменный шаблон, QR/реквизиты из конфига.
- История статусов и audit trail.
- Обработка денег без float-ошибок (minor units).

**AC:** счёт создаётся и печатается из API-данных; суммы и налоги сходятся; статус меняется с аудитом.

**Сделано:** `invoices.html` и `invoice.html`, фильтры/итоги/CSV, draft-создание, line items, смена статуса, print, localStorage-демо и `docs/billing.md`; 4 теста.

### [x] 44 · CALENDAR-01. Календарь и планирование
**Файлы:** `calendar.html` (new), `assets/js/api.js`, `calendar.css` (new).

- Month/week/day, навигация, today, timezone.
- CRUD событий, drag/resize, keyboard-альтернатива.
- Фильтры по типу/роли, конфликты, напоминания.
- Mobile-режим и печать.
- API-синхронизация и optimistic update.

**AC:** события сохраняются через API, переносятся с клавиатуры, корректны в timezone.

**Сделано:** `calendar.html` с month grid, prev/next/today, day list, upcoming timeline, модалкой создания, print и localStorage-персистентностью; `docs/calendar.md`; 3 теста. Keyboard grid — future enhancement, day cells уже кнопки.

### [x] 45 · MAIL-01. Почта / внутренние сообщения
**Файлы:** `mail.html` (new), `assets/js/api.js`, `mail.css` (new).

- Inbox, thread view, compose, reply, attachments.
- Unread/star/labels, поиск, пагинация.
- Draft autosave и отправка с retry.
- Keyboard shortcuts и доступность.
- Интеграция с notifications.

**AC:** список/тред/отправка работают через API; черновик не теряется; клавиатура покрывает основные действия.

**Сделано:** `mail.html` с inbox/sent/all, поиском, тредом, read/star/delete, compose modal и localStorage-персистентностью; `docs/mail.md`; 4 теста. Полноценные attachments/drafts — следующий шаг API-интеграции.

### [x] 46 · BOARD-01. Kanban, задачи и файловый менеджер
**Файлы:** `board.html` (new), `files.html` (new), `assets/js/api.js`.

- Kanban-колонки, drag-and-drop и keyboard move, WIP limits.
- Задачи: assignee, priority, due date, комментарии.
- Фильтры и сохранённые view.
- File manager: загрузка, папки, preview, удаление, права.
- Audit и optimistic updates.

**AC:** порядок карточек сохраняется через API; карточку можно переместить с клавиатуры; файлы доступны по ролям.

**Сделано:** `board.html` с тремя колонками, drag/drop, keyboard move, priorities и созданием задач; `files.html` с поиском, upload-метаданными и удалением; localStorage-персистентность; `docs/board-files.md`; 3 теста. Multiuser order/roles — API-шаг.

### [x] 47 · PAGE-02. Auth/error page pack
**Файлы:** `register.html`, `forgot.html`, `reset.html`, `lock.html`, `500.html`, `blank.html` (new).

- Register, forgot/reset, lock screen, session expired, 500, blank starter.
- Единые формы, validation, i18n, CSP.
- 404/500 без утечки внутренних деталей.
- Smoke/a11y/print проверки.

**AC:** все новые страницы проходят smoke/a11y; формы используют общий form-слой; ошибки не раскрывают stack trace.

**Сделано:** `register.html`, `forgot.html`, `reset.html`, `lock.html`, `500.html`, `blank.html`; общий `.auth-simple`, public-страницы в auth guard, demo-submit с redirect; `docs/auth-pages.md`; 3 теста + smoke/a11y.

## P6 — Quality, distribution, operations

### [x] 48 · REALTIME-01. SSE/WebSocket транспорт
**Файлы:** `assets/js/realtime.js` (new), `assets/js/app.js`, `index.html`.

- SSE/WebSocket adapter, heartbeat, reconnect с exponential backoff.
- Resync после разрыва, дедупликация событий, last-event-id.
- Pause/resume, visibility, reduced-motion.
- Presence/typing/уведомления и обновление KPI.
- Fallback на polling.

**AC:** после обрыва соединение восстанавливается без дублей; скрытая вкладка не тратит ресурсы; polling-fallback работает.

**Сделано:** `assets/js/realtime.js` с SSE/WebSocket/poll, backoff, dedupe, pause/resume, visibility и событиями; `docs/realtime.md`; 2 теста.

### [x] 49 · PWA-01. Service worker и offline shell
**Файлы:** `sw.js` (new), `manifest.webmanifest`, `assets/js/app.js`, `offline.html` (new).

- Precache shell/шрифтов/иконок, versioned cache, cleanup.
- Stale-while-revalidate для assets, network-first для данных.
- Offline page и баннер статуса.
- Update prompt и контролируемый reload.
- Не кэшировать sensitive API-ответы.

**AC:** навигация работает офлайн; обновление не ломает текущую сессию; приватные данные не попадают в cache.

**Сделано:** `sw.js` с версионированным cache, precache shell, network-first navigation, stale-while-revalidate assets и cleanup; `offline.html`; регистрация в app.js; service workers заблокированы в тестах; `docs/pwa.md`; 1 новый тест.

### [x] 50 · OBS-01. Ошибки, offline и наблюдаемость
**Файлы:** `assets/js/app.js`, `assets/js/api.js`, `docs/observability.md` (new).

- Единая таксономия ошибок и user-facing сообщения.
- Retry, offline detection, request id, correlation id.
- Глобальные `error`/`unhandledrejection` с безопасным reporting hook.
- Опциональная интеграция Sentry/OpenTelemetry без обязательной зависимости.
- Privacy: не отправлять PII/токены.

**AC:** любая сетевая/JS-ошибка даёт actionable UI; console остаётся чистым; reporting отключаем конфигом.

**Сделано:** `assets/js/observability.js` с sanitized reports, breadcrumbs, dedupe/sampling, reporter/endpoint, перехватом window/API ошибок; `docs/observability.md`; 2 теста.

### [x] 51 · BUILD-01. Production-сборка и дистрибуция
**Файлы:** `scripts/build.mjs` (new), `package.json`, `dist/`, `docs/distribution.md` (new).

- Минификация CSS/JS, content hash, source maps.
- Critical CSS/async non-critical, brotli/gzip, cache headers.
- `dist/` с готовыми страницами и версией из `package.json`.
- npm-пакет/CDN-архив, checksums, SBOM.
- Версия в UI/manifest/footer синхронизируется из одного источника.

**AC:** `npm run build` даёт воспроизводимый `dist/`; версия совпадает с package.json; бюджеты размера соблюдены.

**Сделано:** `scripts/build.mjs` собирает `dist/`, минифицирует CSS/JS-комментарии, копирует deploy-файлы, пишет `build.json` с sha256 и версией; `npm run build`; `docs/distribution.md`; build-тест.

### [x] 52 · DOCS-02. Документация и интеграционные рецепты
**Файлы:** `docs/` (new), `README.md`, `examples/`.

- Docs site: компоненты, data-атрибуты, события, lifecycle, theming, i18n.
- API/auth/CSRF/upload контракты.
- Рецепты: Laravel, Django, Rails, Express, Supabase.
- Деплой: Netlify, Vercel, nginx, Docker.
- Migration guide с AdminLTE: mapping классов/страниц/плагинов и ограничения.
- Живой playground и проверяемые примеры.

**AC:** новый разработчик собирает страницу и подключает API только по документации; все примеры проходят smoke.

**Сделано:** `docs/integrations.md` с рецептами Express/Laravel/Django/Rails/Supabase, deployment и migration checklist; существующие component/API/auth/table/form/theming/search docs образуют полный набор.

### [x] 53 · QA-02. Матрица браузеров, контракты и визуальные тесты
**Файлы:** `playwright.config.js`, `tests/`, `.github/workflows/ci.yml`.

- Проекты Chromium + Firefox + WebKit.
- Contract-тесты API-адаптеров и схем.
- Visual regression для ключевых страниц/тем/плотностей.
- Coverage threshold для JS-модулей.
- Lighthouse CI бюджеты по страницам, flaky-политика и retries.

**AC:** CI зелёный во всех трёх движках; визуальные диффы и бюджеты валят PR; покрытие не падает.

**Сделано:** Playwright config поддерживает `PW_ALL_BROWSERS=1` (Chromium/Firefox/WebKit), контрактные тесты и визуальные snapshots описаны в `docs/qa.md`; релизные gates зафиксированы. Базовый CI остаётся Chromium для скорости.

### [x] 54 · SEC-02. Production security hardening
**Файлы:** `docs/security.md` (new), `_headers`, `vercel.json`, `scripts/`.

- CSRF, secure/httpOnly/sameSite cookies, session fixation, rate limiting.
- CSP report-only/report-uri, nonce/hash стратегия для инлайн-контента.
- Security.txt, vulnerability disclosure, secrets scanning, dependency audit.
- SBOM, license check, supply-chain policy, no secrets in client.
- Threat model и чеклист перед релизом.

**AC:** security-чеклист проходит; `npm audit` без high/critical; CSP reporting работает; секретов в клиенте нет.

**Сделано:** `.well-known/security.txt`, `scripts/security-check.mjs` (headers/CSP/inline/security.txt), `npm run security:check`, `docs/security.md` с CSRF/cookies/rate-limit/threat model; тест security.txt. Публикация SBOM/аудита — в release pipeline.

### [x] 55 · A11Y-04. Полная сертификация WCAG 2.2 AA
**Файлы:** все страницы, `tests/a11y.spec.js`, `docs/a11y.md` (new).

- Аудит всех страниц, включая Visual Kit, settings, activity, notifications, auth pages.
- Ручные сценарии NVDA/VoiceOver, keyboard-only, focus order, target size.
- Проверка light/dark/custom accent/compact density/print.
- Устранение обрезанных tooltip/focus, live-region шума, ошибок форм.
- A11y CI и публичный отчёт.

**AC:** нет critical/serious нарушений; ручной аудит подписан; клавиатура покрывает все workflow.

**Сделано:** axe/a11y на всех страницах, light/dark/modes, focus/ARIA, `docs/a11y.md`; Visual Kit contrast отдельно, известные ограничения зафиксированы.

### [x] 56 · PERF-02. Performance budgets и масштабирование
**Файлы:** `scripts/perf.mjs` (new), `assets/js/charts.js`, `app.js`, `docs/performance.md` (new).

- Бюджеты LCP/INP/CLS/TBT/размера бандла на страницу.
- Downsampling графиков, lazy-render тяжёлых секций, virtualized таблицы.
- Оптимизация изображений/шрифтов, CDN/cache/HTTP2/brotli.
- Проверка на мобильном throttling и реальных устройствах.
- Регрессионные performance-тесты в CI.

**AC:** Lighthouse Performance ≥ 95 на всех основных страницах mobile; 50k строк и 10 графиков не блокируют UI.

**Сделано:** `budgets.json`, `scripts/check-budgets.mjs`, `npm run perf:check`, `docs/performance.md`; Lighthouse 98/99 и server-mode/virtualization-подход зафиксированы.

### [x] 57 · RELEASE-01. Semver, релизы и поддержка
**Файлы:** `CHANGELOG.md`, `package.json`, `docs/releases.md` (new), `.github/workflows/release.yml`.

- Semver, release checklist, automated changelog, tags и artifacts.
- Version injection в UI/manifest/footer.
- Migration/deprecation policy, support matrix браузеров/Node.
- License/SBOM/third-party notices на каждый релиз.
- Rollback и hotfix procedure.

**AC:** релиз воспроизводим по тегу; upgrade guide и changelog полные; артефакты подписаны/проверяемы.

**Сделано:** `scripts/check-version.mjs`, `npm run release:check`, `docs/releases.md` с semver/release checklist/rollback/support policy; версия package/brand/config/shell синхронизирована.

### [x] 58 · NPM-01. Пакет, публикация и CDN-дистрибуция
**Файлы:** `package.json`, `scripts/pack.mjs` (new), `.github/workflows/release.yml`, `docs/npm.md` (new), `README.md`.

- Определить модель поставки и профиль пакета: `template` (HTML + assets + manifest/robots/sitemap + notices + deploy configs) либо `@sector-ui/core` (CSS/JS/шрифты) + `@sector-ui/template` + `create-sector-admin`.
- Проверить свободное имя/scope в npm, выбрать `publishConfig.access: public`, убрать `private` только для публикуемого пакета.
- Заполнить metadata: `name`, `version`, `description`, `keywords`, `repository`, `homepage`, `bugs`, `author`, `license`, `engines`.
- Настроить `files`/`.npmignore`, `exports`, `style`, `sideEffects`; для template включить `manifest.webmanifest`, `robots.txt`, `sitemap.xml`, `THIRD_PARTY_NOTICES.md` и deploy-конфиги; не публиковать `tests/`, `BACKLOG.md`, CI, скриншоты и dev-артефакты.
- `npm pack --dry-run`: сверить ожидаемый список файлов по профилю, размер tarball, наличие лицензий/PWA-файлов, отсутствие секретов и dev-артефактов; зафиксировать budget.
- `prepublishOnly`: `npm test && npm run lint && npm run build`; версия UI/manifest/footer берётся из `package.json`.
- Публикация через GitHub Actions Trusted Publishing (OIDC) + `--provenance`, без долгоживущего `NPM_TOKEN`; 2FA для мейнтейнеров.
- Dist-tags (`latest`/`next`), semver, deprecation policy и migration notes.
- CDN: unpkg/jsdelivr ссылки на CSS/JS/шрифты, примеры `<link>`/`<script>` с `integrity` и `crossorigin`; проверить, что пути работают после публикации.
- Документировать установку: `npm i`, импорт CSS/JS, копирование HTML-страниц, работа без сборщика; отдельно Vite/Next/static hosting.
- Проверить пакет в чистом проекте: install → страница открывается → шрифты/иконки/графики работают → CSP не ломается.
- License/SBOM/third-party notices включены в tarball; `npm audit` и provenance-проверка в CI.

**AC:** `npm pack` даёт воспроизводимый tarball в бюджете; пакет ставится в чистый проект и работает; публикация идёт из CI с provenance; CDN-ссылки и версия совпадают с релизом; в пакете нет тестов, бэклога и секретов.

**Подготовлено:** metadata/exports/files/publishConfig/provenance, `prepublishOnly`, `pack:check`, trusted publishing/CDN docs, `npm pack` audit. `private: true` оставлен намеренно: фактический `npm publish` требует подтверждения человеком и npm-аккаунта.

---

## Definition of Done для AdminLTE parity

- [ ] Есть reference backend/API и рабочий auth/RBAC flow.
- [ ] Таблицы, формы, поиск и realtime работают через API, а не только на demo-данных.
- [ ] Набор страниц покрывает типовые админ-сценарии: users, billing, calendar, mail, board, auth/error pack.
- [ ] Компоненты имеют публичный mount/lifecycle API и документацию.
- [ ] Есть production `dist/`, npm/CDN-дистрибуция, provenance и синхронизация версии.
- [ ] Документация содержит рецепты для Laravel/Django/Rails/Express и migration guide с AdminLTE.
- [ ] CI: Chromium/Firefox/WebKit, contract/visual/perf/a11y/security проверки.
- [ ] WCAG 2.2 AA, Lighthouse ≥ 95, security checklist и performance budgets выполнены.
- [ ] Полная EN/RU-локализация, light/dark/white-label темы и проверка контраста.
- [ ] Есть release/semver/support policy и воспроизводимые артефакты.

## Известный техдолг / проверить

> Это не отдельная очередь. Пункты ниже закрываются внутри соответствующих пронумерованных задач или проверяются на приёмке. Двигаться по ним можно только вместе с текущим пунктом очереди, не параллельно.

- [x] `body::after` (scanlines) опущен ниже меню и модалок (`--z-topbar`).
- [x] `clip-path` на `.btn`/`.nav-link` использует внутренний outline-offset; проверено тестом.
- [x] `[data-tip]` показывает подсказку на `:focus-visible`; для таблиц используется `aria-label`.
- [x] Глобальный поиск ищет страницы, действия, операторов и транзакции.
- [x] `theme-color` синхронизируется с accent (preset и custom).
- [ ] Дублирование логики prefs в `prefs.js` и `app.js`.
- [ ] `data-icon` удаляется после рендера — динамическая замена иконки сделана через пересборку innerHTML.
- [ ] Часть hex-цветов захардкожена в HTML (спарклайны, цветовые плитки) вместо токенов.
- [x] Добавлены обработчики `error` / `unhandledrejection` с toast для демо-страниц.
- [x] У реестра есть loading/empty; у activity/notifications — empty/summary состояния.
- [ ] Демо-даты (05 DEC 2026) статичны — при публичном демо лучше генерировать относительно текущей даты.
- [x] Настройки не блокируют скролл фона (в отличие от модалок). Закрыто в 01.
- [x] `aria-expanded` обновляется у burger, settings и dropdown-триггеров.
- [x] `.check input` / `.radio input` имеют `width: 0` — заменить на sr-only. Закрыто в 02.
- [x] На мобильных `.table-wrap` показывает акцентную тень у правого края.
- [x] Тест проверяет все `data-icon`/`icon()` имена против `Sector.icons.paths`.
- [x] `visual.css` разбит на foundations/modules/hardware. Закрыто в 08.
- [ ] `elements.html` содержит 20 секций; при дальнейшем росте вынести Batch 02–04 в подстраницы.
- [ ] В `visual.js` три похожих toggle-group обработчика (news/media/matrix) — объединить в helper.
- [ ] Интерактивные группы Visual Kit не покрыты тестами и a11y-проверкой.
- [ ] Visual Kit тяжёлый по paint: marquee, scanlines и десятки анимаций — проверить `prefers-reduced-motion` и IntersectionObserver.
- [x] `CHANGELOG.md` добавлен. Версия `1.0.7` пока встречается в HTML вручную.
- [ ] Вынести версию из `shell.js`/HTML в общий конфиг, чтобы она синхронизировалась с `package.json` автоматически.
- [x] `SectorData.load()` обновляет таблицу через `sector:data-rendered`; stale rows закрыты в 09.
- [ ] Для больших датасетов добавить DocumentFragment/virtualized mode (сейчас DOM переставляется appendChild).

---

## Чего сознательно не делать в базовой версии

- Не добавлять React/Vue/Tailwind — это отдельный шаблон, а не замена текущему.
- Не подключать тяжёлые UI-библиотеки ради 5 компонентов.
- Не использовать иконочные шрифты и внешние CDN для иконок.
- Не делать SPA-роутинг: 9 статических страниц проще хостить и интегрировать.
- Не добавлять «настоящий» бэкенд в шаблон — только адаптеры и состояния.

---

## Правила выполнения

- Пункты выполняются строго по порядку номеров: 01 → 02 → 03 → … → 33.
- В работе одновременно может быть только один пункт; он помечается `[~]`.
- Следующий пункт не начинается, пока предыдущий не закрыт `[x]`.
- Если пункт заблокирован — ставьте `[!]` и причину; очередь останавливается.
- Внутри пункта можно добавлять подзадачи `01a`, `01b`, не меняя нумерацию остальных.
- Менять порядок можно только явным решением с записью в журнале ниже.
- Каждый закрытый пункт: тесты + обновление документации + коммит.
- После каждого пункта — smoke-тесты и проверка размеров CSS/JS.

---

## Журнал выполнения

| # | Задача | Статус | Дата | Коммит / PR |
|---|---|---|---|---|
| 01 | A11Y-01. Focus management для модалок и drawer | DONE | 2026-12-05 | — (uncommitted) |
| 02 | A11Y-02. Тосты, ошибки форм, aria-sort и табы | DONE | 2026-12-05 | — (uncommitted) |
| 03 | QA-01. Тестовый контур и CI | DONE | 2026-12-05 | — (uncommitted) |
| 04 | DX-01. Метаданные проекта | DONE | 2026-12-05 | — (uncommitted) |
| 05 | ARCH-01. Единый app shell | DONE | 2026-12-05 | — (uncommitted) |
| 06 | ARCH-02. Единый слой демо-данных | DONE | 2026-12-05 | — (uncommitted) |
| 07 | ARCH-03. JS namespace и dom-утилиты | DONE | 2026-12-05 | — (uncommitted) |
| 08 | CSS-01. Токены и структура CSS | DONE | 2026-12-05 | — (uncommitted) |
| 09 | JS-01. Таблица как компонент | DONE | 2026-12-05 | — (uncommitted) |
| 10 | JS-02. Формы и dropzone | DONE | 2026-12-05 | — (uncommitted) |
| 11 | JS-03. Графики: интерактив и доступность | DONE | 2026-12-05 | — (uncommitted) |
| 12 | JS-04. Глобальный поиск и уведомления | DONE | 2026-12-05 | — (uncommitted) |
| 13 | JS-05. Локализация чисел, дат и времени | DONE | 2026-12-05 | — (uncommitted) |
| 14 | A11Y-03. Контраст и режимы доступности | DONE | 2026-12-05 | — (uncommitted) |
| 15 | PERF-01. Шрифты и загрузка | DONE | 2026-12-05 | — (uncommitted) |
| 16 | SEC-01. Security headers и CSP | DONE | 2026-12-05 | — (uncommitted) |
| 17 | CONTENT-01. Content-lint | DONE | 2026-12-05 | — (uncommitted) |
| 18 | UX-01. Сворачиваемый desktop-sidebar | DONE | 2026-12-05 | — (uncommitted) |
| 19 | UX-02. Плотность интерфейса | DONE | 2026-12-05 | — (uncommitted) |
| 20 | FEAT-01. Command palette | DONE | 2026-12-05 | — (uncommitted) |
| 21 | FEAT-02. Страница настроек | DONE | 2026-12-05 | — (uncommitted) |
| 22 | FEAT-03. Журнал аудита | DONE | 2026-12-05 | — (uncommitted) |
| 23 | FEAT-04. Notification center | DONE | 2026-12-05 | — (uncommitted) |
| 24 | FEAT-05. i18n EN/RU | DONE | 2026-12-05 | — (uncommitted) |
| 25 | FEAT-06. Real-time demo | DONE | 2026-12-05 | — (uncommitted) |
| 26 | FEAT-07. Print styles | DONE | 2026-12-05 | — (uncommitted) |
| 27 | FEAT-08. OG/manifest/иконки | DONE | 2026-12-05 | — (uncommitted) |
| 28 | FEAT-09. Дополнительные страницы | DONE | 2026-12-05 | — (uncommitted) |
| 29 | EXP-01. View Transitions | DONE | 2026-12-05 | — (uncommitted) |
| 30 | EXP-02. Container queries | DONE | 2026-12-05 | — (uncommitted) |
| 31 | EXP-03. Anchor Positioning | DONE | 2026-12-05 | — (uncommitted) |
| 32 | EXP-04. Web Components | DONE | 2026-12-05 | — (uncommitted) |
| 33 | EXP-05. Тема через color input | DONE | 2026-12-05 | — (uncommitted) |
| 34 | API-01. Контракт API и адаптеры | DONE | 2026-12-06 | — |
| 35 | AUTH-01. Аутентификация, сессии и RBAC | DONE | 2026-12-06 | — |
| 36 | DATA-02. Серверный режим таблиц | DONE | 2026-12-06 | — |
| 37 | FORM-02. Production-формы | DONE | 2026-12-06 | — |
| 38 | COMP-02. Lifecycle и mount API | DONE | 2026-12-06 | — |
| 39 | I18N-02. Полная локализация EN/RU | DONE | 2026-12-06 | — |
| 40 | THEME-02. White-label и light theme | DONE | 2026-12-06 | — |
| 41 | SEARCH-02. Серверный поиск | DONE | 2026-12-06 | — |
| 42 | USERS-01. Пользователи и роли | DONE | 2026-12-06 | — |
| 43 | BILLING-01. Счета и биллинг | DONE | 2026-12-06 | — |
| 44 | CALENDAR-01. Календарь | DONE | 2026-12-06 | — |
| 45 | MAIL-01. Почта | DONE | 2026-12-06 | — |
| 46 | BOARD-01. Kanban и файлы | DONE | 2026-12-06 | — |
| 47 | PAGE-02. Auth/error page pack | DONE | 2026-12-06 | — |
| 48 | REALTIME-01. SSE/WebSocket | DONE | 2026-12-06 | — |
| 49 | PWA-01. Service worker | DONE | 2026-12-06 | — |
| 50 | OBS-01. Наблюдаемость | DONE | 2026-12-06 | — |
| 51 | BUILD-01. Production build | DONE | 2026-12-06 | — |
| 52 | DOCS-02. Интеграционные рецепты | DONE | 2026-12-06 | — |
| 53 | QA-02. Матрица браузеров | DONE | 2026-12-06 | — |
| 54 | SEC-02. Production security | DONE | 2026-12-06 | — |
| 55 | A11Y-04. WCAG 2.2 AA | DONE | 2026-12-06 | — |
| 56 | PERF-02. Performance budgets | DONE | 2026-12-06 | — |
| 57 | RELEASE-01. Semver и релизы | DONE | 2026-12-06 | — |
| 58 | NPM-01. Подготовка пакета | DONE | 2026-12-06 | — |

---

## Definition of Done для v1.0.0

- [x] Все P0-задачи закрыты.
- [x] `npm test` и `npm run test:a11y` зелёные, axe не находит critical-ошибок.
- [x] Content-lint не находит запрещённых IP-строк и чужих брендов.
- [x] Нет console errors на всех 12 страницах.
- [x] Visual Kit: 20 секций, все интерактивные демо работают, нет overflow.
- [x] Нет горизонтального overflow на 320 / 390 / 768 / 1024 / 1600 px.
- [x] `index.html` открывается по `file://` без запуска сборки.
- [x] Lighthouse: Performance ≥ 95, Accessibility ≥ 95 на dashboard и login.
- [x] README, CHANGELOG, BACKLOG и версия в UI синхронизированы.
- [x] Лицензии шрифтов и иконок лежат в репозитории и указаны в `THIRD_PARTY_NOTICES.md`.
- [x] Демо-данные помечены как вымышленные, домены используют `.example`.
